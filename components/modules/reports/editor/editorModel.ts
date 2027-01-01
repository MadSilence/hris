import type {
  ReportBucket,
  ReportDataset,
  ReportDateRef,
  ReportDefinition,
  ReportDimension,
  ReportMeasureKind,
  ReportRange,
  ReportStep,
  ReportTime,
} from "@/api/modules/reports/dto";
import type { FilterDTO } from "@/models/user/fields";
import { isoToDate, isoToday } from "@/lib/date";
import { chartHint, type ChartKind } from "../charts";
import { periodOfRange, rangeOfPeriod, resolveDateRef, sameDateRef, type NamedPeriod, type PeriodRefs } from "../period";
import type { TimeSplit } from "./editorCatalogue";

/**
 * The editor's settings — what the four choices and the chart say — and their translation to and from a report's
 * definition. Pure: the window holds the state, this decides what it means.
 */

/** Dates none of the lists below names: kept as the report says them and worded by the days they fall on. */
export type AsWritten = "AS_WRITTEN";

export type DayPreset = "TODAY" | "END_OF_LAST_MONTH" | "END_OF_LAST_QUARTER" | "END_OF_LAST_YEAR" | "DATE";
export const DAY_PRESETS: readonly DayPreset[] = ["TODAY", "END_OF_LAST_MONTH", "END_OF_LAST_QUARTER", "END_OF_LAST_YEAR", "DATE"];

export type PeriodPreset = Exclude<NamedPeriod, "LAST_3_MONTHS"> | "RANGE";
export const PERIOD_PRESETS: readonly PeriodPreset[] = ["LAST_30_DAYS", "LAST_12_MONTHS", "THIS_YEAR", "LAST_YEAR", "LAST_QUARTER", "RANGE"];

export type ComparePreset = "NONE" | "MONTH" | "QUARTER" | "YEAR" | "DATE";
export const COMPARE_PRESETS: readonly ComparePreset[] = ["MONTH", "QUARTER", "YEAR", "DATE", "NONE"];

export type MeasureChoice = { dataset: ReportDataset; id: string; field?: string | null };

export type SplitChoice =
  | { kind: "FIELD"; field: string; bucket?: ReportBucket | null; edges?: number[] | null }
  | { kind: "TIME"; step: TimeSplit };

export type EditorSettings = {
  measure: MeasureChoice | null;
  split: SplitChoice | null;
  /** The second split: a field, one day only. */
  thenBy: Extract<SplitChoice, { kind: "FIELD" }> | null;
  people: { some: boolean; filters: FilterDTO[]; includeInactive: boolean };
  when: {
    kind: "DAY" | "PERIOD";
    day: DayPreset | AsWritten;
    /** Another date, `yyyy-MM-dd`. */
    date: string;
    period: PeriodPreset | AsWritten;
    /** Another period. */
    range: { start: string; end: string } | null;
    writtenDay?: ReportDateRef;
    writtenPeriod?: PeriodRefs;
  };
  compare: { preset: ComparePreset | AsWritten; date: string; written?: ReportDateRef };
  chart: ChartKind | null;
};

/** What the editor needs to know about the measure picked. */
export type MeasureFacts = { kind: ReportMeasureKind; percent: boolean };

export const emptySettings = (today: string): EditorSettings => ({
  measure: null,
  split: null,
  thenBy: null,
  people: { some: false, filters: [], includeInactive: false },
  when: { kind: "DAY", day: "TODAY", date: today, period: "LAST_12_MONTHS", range: null },
  compare: { preset: "NONE", date: today },
  chart: null,
});

type DateRef = ReportDateRef;
const rel = (relative: DateRef["relative"]): DateRef => ({ relative });
const fixed = (date: string): DateRef => ({ date });

/**
 * Public holidays are counted over calendars, not people: every day the calendars hold, with no population to pick, no
 * day to read them on and nothing to compare with. The engine refuses all three.
 */
export const aboutCalendars = (measure: MeasureChoice | null | undefined): boolean => measure?.dataset === "PUBLIC_HOLIDAYS";

/** Things that happen (hires) and a module's numbers (days absent) are counted over a period, never on one day. */
export const needsPeriod = (measure: MeasureChoice | null, facts: MeasureFacts | null): boolean =>
  Boolean(measure && !aboutCalendars(measure) && (measure.dataset !== "PEOPLE" || facts?.kind === "FLOW"));

/** Whether the settings read over a period: a calendar's days never are. */
export const overPeriod = (settings: EditorSettings): boolean => !aboutCalendars(settings.measure) && settings.when.kind === "PERIOD";

const DAY_MS = 86_400_000;

const spanDays = (start: string, end: string) => Math.round((isoToDate(end).getTime() - isoToDate(start).getTime()) / DAY_MS);

const rangeOf = (when: EditorSettings["when"]): PeriodRefs => {
  if (when.period === "RANGE") return when.range ? { from: fixed(when.range.start), to: fixed(when.range.end) } : rangeOfPeriod("LAST_12_MONTHS");
  if (when.period === "AS_WRITTEN") return when.writtenPeriod ?? rangeOfPeriod("LAST_12_MONTHS");
  return rangeOfPeriod(when.period);
};

/** The step of a period's line when no time split names one: weeks for a month, months for a year, quarters beyond. */
export const autoStep = (when: EditorSettings["when"]): ReportStep => {
  if (when.period === "LAST_30_DAYS") return "WEEK";
  if (when.period !== "RANGE" && when.period !== "AS_WRITTEN") return "MONTH";
  if (when.period === "RANGE" && !when.range) return "MONTH";
  const { from, to } = rangeOf(when);
  const today = isoToday();
  const days = spanDays(resolveDateRef(from, today), resolveDateRef(to, today));
  return days <= 62 ? "WEEK" : days <= 731 ? "MONTH" : "QUARTER";
};

const dayOf = (when: EditorSettings["when"]): DateRef => {
  if (when.day === "DATE") return fixed(when.date);
  if (when.day === "AS_WRITTEN") return when.writtenDay ?? rel("TODAY");
  return rel(when.day);
};

/** The day the report is read on: the day picked, or the period's last. What it is compared with counts from here. */
export const readOn = (when: EditorSettings["when"], today: string): string =>
  resolveDateRef(when.kind === "PERIOD" ? rangeOf(when).to : dayOf(when), today);

const compareOf = (compare: EditorSettings["compare"]): DateRef | null => {
  switch (compare.preset) {
    case "NONE":
      return null;
    case "MONTH":
      return rel("SAME_DATE_LAST_MONTH");
    case "QUARTER":
      return rel("SAME_DATE_LAST_QUARTER");
    case "YEAR":
      return rel("SAME_DATE_LAST_YEAR");
    case "DATE":
      return fixed(compare.date);
    case "AS_WRITTEN":
      return compare.written ?? null;
  }
};

const populationOf = (people: EditorSettings["people"]) => ({
  filters: people.some && people.filters.length > 0 ? people.filters : null,
  includeInactive: people.includeInactive || null,
});

const measureOf = (measure: Pick<MeasureChoice, "id" | "field">) => ({ id: measure.id, ...(measure.field ? { field: measure.field } : {}) });

const dimensionOf = (split: Extract<SplitChoice, { kind: "FIELD" }>): ReportDimension => ({
  field: split.field,
  ...(split.bucket ? { bucket: split.bucket } : {}),
  ...(split.edges ? { edges: split.edges } : {}),
});

/** A report that lists people or their changes: it counts nothing, so it is whole without a measure. */
export const isList = (base: ReportDefinition | null | undefined): boolean =>
  base?.shape === "TABLE" || (base?.shape as string | undefined) === "CHANGES";

const sameJson = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

type Untouched = { measure: boolean; split: boolean; steps: boolean; people: boolean; when: boolean; compare: boolean; chart: boolean };

/**
 * Which settings still say what `base` was read as. A definition holds more than the settings can say, so the part a
 * setting feeds is written anew only once that setting changed.
 */
const untouchedOf = (settings: EditorSettings, base: ReportDefinition | null | undefined): Untouched | null => {
  if (!base) return null;
  const was = fromDefinition(base, settings.when.date);
  const splits = (s: EditorSettings) => [s.split?.kind === "FIELD" ? dimensionOf(s.split) : s.split, s.thenBy ? dimensionOf(s.thenBy) : null];
  const step = (s: EditorSettings) => (s.split?.kind === "TIME" ? s.split.step : null);
  const said = (when: EditorSettings["when"]) => (when.kind === "PERIOD" ? rangeOf(when) : dayOf(when));
  const measure = (m: MeasureChoice | null) => (m ? { dataset: m.dataset, ...measureOf(m) } : null);
  return {
    measure: sameJson(measure(settings.measure), measure(was.measure)),
    split: sameJson(splits(settings), splits(was)),
    steps: step(settings) === step(was),
    people: sameJson(populationOf(settings.people), populationOf(was.people)),
    when: settings.when.kind === was.when.kind && sameJson(said(settings.when), said(was.when)),
    compare: sameJson(compareOf(settings.compare), compareOf(was.compare)),
    chart: settings.chart === was.chart,
  };
};

/** One figure a group for the whole period, as `base` counts it, rather than a line through it. */
const totalsPeriod = (settings: EditorSettings, base: ReportDefinition | null | undefined, same: Untouched | null): boolean =>
  Boolean(same?.measure) &&
  base?.time?.mode === "RANGE" &&
  (base.shape === "AGGREGATE" || base.shape === "FLOW") &&
  overPeriod(settings) &&
  settings.split?.kind !== "TIME";

/** The chart `base` names, while what it is drawn from is still the same. */
const ownChart = (settings: EditorSettings, base: ReportDefinition | null | undefined, same: Untouched | null): ChartKind | null => {
  if (!same?.measure || !same.split || (base?.time?.mode === "RANGE") !== overPeriod(settings)) return null;
  const hint = chartHint(base?.chart?.type);
  return hint === "BAR" ? "BARS" : hint;
};

const chartsByRule = (settings: EditorSettings, facts: MeasureFacts | null, totals: boolean): ChartKind[] => {
  const field = settings.split?.kind === "FIELD" ? settings.split : null;
  if (field?.field === "sys:person") return ["TABLE"];
  const rate = facts?.percent ?? false;
  const parts: ChartKind[] = rate ? ["BARS", "COLUMNS", "NUMBER"] : ["BARS", "COLUMNS", "DONUT", "NUMBER"];
  if (totals && field && !settings.thenBy) return [...parts, "MULTI_LINE", "HEAT_MAP"];
  if (totals && !field) return ["NUMBER", "LINE", "COLUMNS"];
  if (overPeriod(settings) && !totals) return field ? ["MULTI_LINE", "HEAT_MAP", "TABLE"] : ["LINE", "COLUMNS", "NUMBER"];
  if (!field) return ["NUMBER"];
  if (settings.thenBy) return rate ? ["HEAT_MAP", "TABLE"] : ["STACKED_BARS", "HEAT_MAP", "TABLE"];
  return parts;
};

/** The charts this report may be drawn as, the first picked by default (the rule behind the picture buttons). */
export const chartsThatFit = (settings: EditorSettings, facts: MeasureFacts | null, base?: ReportDefinition | null): ChartKind[] => {
  if (!settings.measure) return isList(base) ? ["TABLE"] : [];
  const same = untouchedOf(settings, base);
  const fits = chartsByRule(settings, facts, totalsPeriod(settings, base, same));
  const own = ownChart(settings, base, same);
  return own && !fits.includes(own) ? [own, ...fits] : fits;
};

/** The chart drawn: the one picked while it fits, else the first that does. */
export const chartOf = (settings: EditorSettings, facts: MeasureFacts | null, base?: ReportDefinition | null): ChartKind | null => {
  const fits = chartsThatFit(settings, facts, base);
  return settings.chart && fits.includes(settings.chart) ? settings.chart : fits[0] ?? null;
};

/**
 * The definition the settings describe, or null while nothing is picked. What the settings cannot say — a template's
 * sort and limit, its other measures, a rolling window, a date no list names — is kept from `base` while the setting it
 * belongs to is unchanged.
 */
export const toDefinition = (
  settings: EditorSettings,
  facts: MeasureFacts | null,
  base?: ReportDefinition | null,
): ReportDefinition | null => {
  const same = untouchedOf(settings, base);
  const people = same?.people ? base?.population : populationOf(settings.people);
  if (!settings.measure) {
    if (!base || !isList(base)) return null;
    const time: ReportTime = overPeriod(settings)
      ? { ...base.time, mode: "RANGE", range: { ...base.time?.range, ...rangeOf(settings.when) } }
      : { mode: "AS_OF", asOf: dayOf(settings.when) };
    return { ...base, population: people, ...(same?.when ? {} : { time }) };
  }

  const calendars = aboutCalendars(settings.measure);
  const sameDataset = Boolean(base) && (base?.dataset ?? "PEOPLE") === settings.measure.dataset;
  const period = overPeriod(settings) || needsPeriod(settings.measure, facts);
  const sameSpan = (base?.time?.mode === "RANGE") === period;
  const totals = totalsPeriod(settings, base, same);
  const chart = chartOf(settings, facts, base);
  const own = Boolean(same?.chart && same.measure && same.split && sameSpan);
  // Number picked is the number alone with its comparison: a split would draw its parts under it.
  const alone = chart === "NUMBER" && (!period || totals) && !own;
  const fieldSplit = settings.split?.kind === "FIELD" && !alone ? settings.split : null;

  const drawnOverTime = chart === "LINE" || chart === "MULTI_LINE" || (chart === "COLUMNS" && !fieldSplit) || (chart === "HEAT_MAP" && !settings.thenBy);
  const shape: ReportDefinition["shape"] = !period ? "AGGREGATE" : totals && (own || !drawnOverTime) ? base?.shape : "SERIES";

  const sameGroups = sameDataset && same?.split && sameSpan && shape === base?.shape && !alone;
  const picked = [fieldSplit, shape === "SERIES" ? null : fieldSplit && settings.thenBy].flatMap((split) => (split ? [dimensionOf(split)] : []));
  const groupBy = sameGroups ? base?.groupBy : picked.length > 0 ? picked : null;

  const compareTo = compareOf(settings.compare);
  let time: ReportTime | null | undefined;
  if (calendars) {
    time = sameDataset ? base?.time : { mode: "LIVE" };
  } else if (period) {
    const written = same?.when && sameSpan ? base?.time?.range : null;
    const step =
      settings.split?.kind === "TIME" ? settings.split.step : ((same?.steps ? written?.step : null) ?? (shape === "SERIES" ? autoStep(settings.when) : null));
    const window = shape === "SERIES" && same?.measure ? base?.time?.range?.window : null;
    const { from, to } = written ?? rangeOf(settings.when);
    const range: ReportRange = { from, to, ...(step ? { step } : {}), ...(window ? { window } : {}) };
    time = { mode: "RANGE", range, ...(compareTo ? { compareTo } : {}) };
  } else if (same?.when && same.compare && sameSpan) {
    time = base?.time;
  } else {
    time = { mode: "AS_OF", asOf: dayOf(settings.when), ...(compareTo ? { compareTo } : {}) };
  }

  const keepOrder = same?.measure && sameJson(base?.groupBy ?? [], groupBy ?? []);

  return {
    definitionVersion: base?.definitionVersion ?? null,
    dataset: settings.measure.dataset,
    population: calendars ? (sameDataset ? base?.population : null) : people,
    shape,
    groupBy,
    measures: same?.measure ? base?.measures : [measureOf(settings.measure)],
    time,
    ...(keepOrder && base?.sort ? { sort: base.sort } : {}),
    ...(keepOrder && base?.limit ? { limit: base.limit } : {}),
    chart: own ? base?.chart : chart ? { type: chart } : null,
  };
};

/** A saved range back to the list's words; one the list does not name is kept as it is written. */
const periodSaid = (range: ReportRange | null | undefined): Pick<EditorSettings["when"], "period" | "range" | "writtenPeriod"> => {
  const named = periodOfRange(range);
  if (named && named !== "LAST_3_MONTHS") return { period: named, range: null };
  const { from, to } = range ?? {};
  if (from?.date && to?.date && !from.offset && !to.offset) return { period: "RANGE", range: { start: from.date, end: to.date } };
  return { period: "AS_WRITTEN", range: null, writtenPeriod: { from: from ?? rel("TODAY"), to: to ?? rel("TODAY") } };
};

const daySaid = (ref: DateRef | null | undefined, today: string): Pick<EditorSettings["when"], "day" | "date" | "writtenDay"> => {
  const named = DAY_PRESETS.find((d) => d !== "DATE" && sameDateRef(ref, rel(d)));
  if (named) return { day: named, date: today };
  if (ref?.date && !ref.offset) return { day: "DATE", date: ref.date };
  return ref ? { day: "AS_WRITTEN", date: today, writtenDay: ref } : { day: "TODAY", date: today };
};

const compareSaid = (ref: DateRef | null | undefined, today: string): EditorSettings["compare"] => {
  if (!ref) return { preset: "NONE", date: today };
  const named = COMPARE_PRESETS.find((p) => p !== "DATE" && p !== "NONE" && sameDateRef(ref, compareOf({ preset: p, date: today })));
  if (named) return { preset: named, date: today };
  return ref.date && !ref.offset ? { preset: "DATE", date: ref.date } : { preset: "AS_WRITTEN", date: today, written: ref };
};

const TIME_BUCKETS = new Set<string>(["MONTH", "QUARTER", "YEAR"]);

/** A definition — a template, a saved report — as the editor's settings; what they cannot say stays in the definition. */
export const fromDefinition = (definition: ReportDefinition | null | undefined, today: string): EditorSettings => {
  const settings = emptySettings(today);
  if (!definition) return settings;
  const first = definition.measures?.[0];
  if (first && definition.shape !== "TABLE") {
    settings.measure = { dataset: definition.dataset ?? "PEOPLE", id: first.id, ...(first.field ? { field: first.field } : {}) };
  }
  const dims = (definition.groupBy ?? []).filter((d) => !(d.bucket && TIME_BUCKETS.has(d.bucket)));
  const [one, two] = dims.map<Extract<SplitChoice, { kind: "FIELD" }>>((d) => ({
    kind: "FIELD",
    field: d.field,
    ...(d.bucket ? { bucket: d.bucket } : {}),
    ...(d.edges ? { edges: d.edges } : {}),
  }));
  settings.split = one ?? null;
  settings.thenBy = two ?? null;

  const filters = definition.population?.filters ?? [];
  settings.people = { some: filters.length > 0, filters, includeInactive: definition.population?.includeInactive === true };

  const time = definition.time;
  if (time?.mode === "RANGE") {
    settings.when = { ...settings.when, kind: "PERIOD", ...periodSaid(time.range) };
    const step = time.range?.step;
    if (!one && definition.shape === "SERIES" && step && step !== autoStep(settings.when) && step !== "WEEK") settings.split = { kind: "TIME", step };
  } else if (time?.mode === "AS_OF") {
    settings.when = { ...settings.when, kind: "DAY", ...daySaid(time.asOf, today) };
  }
  settings.compare = compareSaid(time?.compareTo, today);

  const hint = chartHint(definition.chart?.type);
  settings.chart = hint === "BAR" ? "BARS" : hint;
  return settings;
};

/** Moving to a measure that is counted over time: the period list, the one-day choices dropped. */
export const withMeasure = (settings: EditorSettings, measure: MeasureChoice, facts: MeasureFacts | null): EditorSettings => {
  const next: EditorSettings = { ...settings, measure };
  if (needsPeriod(measure, facts) && next.when.kind === "DAY") next.when = { ...next.when, kind: "PERIOD" };
  if (measure.dataset !== settings.measure?.dataset) {
    next.split = null;
    next.thenBy = null;
  }
  return next;
};

/** Whether the settings are ready to run: something to count, and the dates a choice needs. */
export const isComplete = (settings: EditorSettings): boolean => {
  if (!settings.measure) return false;
  if (aboutCalendars(settings.measure)) return true;
  if (settings.when.kind === "PERIOD" && settings.when.period === "RANGE" && !settings.when.range) return false;
  if (settings.when.kind === "DAY" && settings.when.day === "DATE" && !settings.when.date) return false;
  return true;
};
