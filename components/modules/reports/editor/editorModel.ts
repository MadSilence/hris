import type {
  ReportBucket,
  ReportDataset,
  ReportDateRef,
  ReportDefinition,
  ReportDimension,
  ReportMeasureKind,
  ReportRange,
  ReportRelativeDate,
  ReportStep,
  ReportTime,
} from "@/api/modules/reports/dto";
import type { FilterDTO } from "@/models/user/fields";
import { dateToISO, isoToDate } from "@/lib/date";
import { chartHint, type ChartKind } from "../charts";
import type { TimeSplit } from "./editorCatalogue";

/**
 * The editor's settings — what the four choices and the chart say — and their translation to and from a report's
 * definition. Pure: the window holds the state, this decides what it means.
 */

export type DayPreset = "TODAY" | "END_OF_LAST_MONTH" | "END_OF_LAST_QUARTER" | "END_OF_LAST_YEAR" | "DATE";
export const DAY_PRESETS: readonly DayPreset[] = ["TODAY", "END_OF_LAST_MONTH", "END_OF_LAST_QUARTER", "END_OF_LAST_YEAR", "DATE"];

export type PeriodPreset = "LAST_30_DAYS" | "LAST_12_MONTHS" | "THIS_YEAR" | "LAST_YEAR" | "LAST_QUARTER" | "RANGE";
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
    day: DayPreset;
    /** Another date, `yyyy-MM-dd`. */
    date: string;
    period: PeriodPreset;
    /** Another period. */
    range: { start: string; end: string } | null;
  };
  compare: { preset: ComparePreset; date: string };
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

/** "The last 30 days" is today moved by `-P29D`: the engine reads the offset. */
type DateRef = ReportDateRef;
const rel = (relative: ReportRelativeDate, offset?: string): DateRef => ({
  relative,
  ...(offset ? { offset } : {}),
});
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

/** The step of a period's line when no time split names one: weeks for a month, months for a year, quarters beyond. */
export const autoStep = (when: EditorSettings["when"]): ReportStep => {
  switch (when.period) {
    case "LAST_30_DAYS":
      return "WEEK";
    case "RANGE": {
      if (!when.range) return "MONTH";
      const days = spanDays(when.range.start, when.range.end);
      return days <= 62 ? "WEEK" : days <= 731 ? "MONTH" : "QUARTER";
    }
    default:
      return "MONTH";
  }
};

const rangeOf = (when: EditorSettings["when"]): { from: DateRef; to: DateRef } => {
  switch (when.period) {
    case "LAST_30_DAYS":
      return { from: rel("TODAY", "-P29D"), to: rel("TODAY") };
    case "LAST_12_MONTHS":
      return { from: rel("SAME_DATE_LAST_YEAR"), to: rel("TODAY") };
    case "THIS_YEAR":
      return { from: rel("START_OF_THIS_YEAR"), to: rel("TODAY") };
    case "LAST_YEAR":
      return { from: rel("START_OF_LAST_YEAR"), to: rel("END_OF_LAST_YEAR") };
    case "LAST_QUARTER":
      return { from: rel("START_OF_LAST_QUARTER"), to: rel("END_OF_LAST_QUARTER") };
    case "RANGE":
      return when.range ? { from: fixed(when.range.start), to: fixed(when.range.end) } : { from: rel("SAME_DATE_LAST_YEAR"), to: rel("TODAY") };
  }
};

const dayOf = (when: EditorSettings["when"]): DateRef => (when.day === "DATE" ? fixed(when.date) : rel(when.day));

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
  }
};

const dimensionOf = (split: Extract<SplitChoice, { kind: "FIELD" }>): ReportDimension => ({
  field: split.field,
  ...(split.bucket ? { bucket: split.bucket } : {}),
  ...(split.edges ? { edges: split.edges } : {}),
});

/** A report that lists people or their changes: it counts nothing, so it is whole without a measure. */
export const isList = (base: ReportDefinition | null | undefined): boolean =>
  base?.shape === "TABLE" || (base?.shape as string | undefined) === "CHANGES";

/** What a list's When may be: changes happen over a period, people are listed on a day; null leaves the choice. */
export const listWhen = (base: ReportDefinition | null | undefined): "DAY" | "PERIOD" | null =>
  !isList(base) ? null : base?.shape !== "TABLE" || base.time?.mode === "RANGE" ? "PERIOD" : "DAY";

/** The charts this report may be drawn as, the first picked by default (the rule behind the picture buttons). */
export const chartsThatFit = (settings: EditorSettings, facts: MeasureFacts | null, base?: ReportDefinition | null): ChartKind[] => {
  if (!settings.measure) return isList(base) ? ["TABLE"] : [];
  const field = settings.split?.kind === "FIELD" ? settings.split : null;
  if (field?.field === "sys:person") return ["TABLE"];
  const rate = facts?.percent ?? false;
  if (overPeriod(settings)) return field ? ["MULTI_LINE", "HEAT_MAP", "TABLE"] : ["LINE", "COLUMNS", "NUMBER"];
  if (!field) return ["NUMBER"];
  if (settings.thenBy) return rate ? ["HEAT_MAP", "TABLE"] : ["STACKED_BARS", "HEAT_MAP", "TABLE"];
  return rate ? ["BARS", "COLUMNS", "NUMBER"] : ["BARS", "COLUMNS", "DONUT", "NUMBER"];
};

/** The chart drawn: the one picked while it fits, else the first that does. */
export const chartOf = (settings: EditorSettings, facts: MeasureFacts | null, base?: ReportDefinition | null): ChartKind | null => {
  const fits = chartsThatFit(settings, facts, base);
  return settings.chart && fits.includes(settings.chart) ? settings.chart : fits[0] ?? null;
};

const sameJson = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/**
 * The definition the settings describe, or null while nothing is picked. What the settings cannot say — a template's
 * sort and limit, its other measures — is kept from `base` while the part it belongs to is unchanged.
 */
export const toDefinition = (
  settings: EditorSettings,
  facts: MeasureFacts | null,
  base?: ReportDefinition | null,
): ReportDefinition | null => {
  const calendars = aboutCalendars(settings.measure);
  const population = calendars
    ? null
    : {
        filters: settings.people.some && settings.people.filters.length > 0 ? settings.people.filters : null,
        includeInactive: settings.people.includeInactive || null,
      };
  if (!settings.measure) {
    if (!base || !isList(base)) return null;
    const time: ReportTime = overPeriod(settings)
      ? { ...base.time, mode: "RANGE", range: { ...base.time?.range, ...rangeOf(settings.when) } }
      : { mode: "AS_OF", asOf: dayOf(settings.when) };
    // Untouched, the time stays as it was written: "today" may be said in two ways.
    const said = (when: EditorSettings["when"]) => (when.kind === "PERIOD" ? rangeOf(when) : dayOf(when));
    const same = sameJson(said(settings.when), said(fromDefinition(base, settings.when.date).when));
    return { ...base, population, ...(same ? {} : { time }) };
  }

  const period = overPeriod(settings) || needsPeriod(settings.measure, facts);
  const chart = chartOf(settings, facts, base);
  // Number picked is the number alone with its comparison: a split would draw its parts under it.
  const fieldSplit = settings.split?.kind === "FIELD" && !(chart === "NUMBER" && !period) ? settings.split : null;
  const groupBy: ReportDimension[] = [];
  if (fieldSplit) groupBy.push(dimensionOf(fieldSplit));
  if (fieldSplit && settings.thenBy && !period) groupBy.push(dimensionOf(settings.thenBy));

  const compareTo = compareOf(settings.compare);
  let time: ReportTime;
  if (calendars) {
    time = { mode: "LIVE" };
  } else if (period) {
    const step: ReportStep = settings.split?.kind === "TIME" ? settings.split.step : autoStep(settings.when);
    const range: ReportRange = { ...rangeOf(settings.when), step };
    time = { mode: "RANGE", range, ...(compareTo ? { compareTo } : {}) };
  } else {
    time = { mode: "AS_OF", asOf: dayOf(settings.when), ...(compareTo ? { compareTo } : {}) };
  }

  const measure = { id: settings.measure.id, ...(settings.measure.field ? { field: settings.measure.field } : {}) };
  const baseMeasures = base?.measures ?? [];
  const sameMeasure = sameJson(baseMeasures[0] ? { id: baseMeasures[0].id, ...(baseMeasures[0].field ? { field: baseMeasures[0].field } : {}) } : null, measure);
  const measures = sameMeasure && baseMeasures.length > 1 ? [measure, ...baseMeasures.slice(1)] : [measure];
  const keepOrder = sameMeasure && sameJson(base?.groupBy ?? [], groupBy);

  return {
    definitionVersion: base?.definitionVersion ?? null,
    dataset: settings.measure.dataset,
    population,
    shape: period ? "SERIES" : "AGGREGATE",
    groupBy: groupBy.length > 0 ? groupBy : null,
    measures,
    time,
    ...(keepOrder && base?.sort ? { sort: base.sort } : {}),
    ...(keepOrder && base?.limit ? { limit: base.limit } : {}),
    chart: chart ? { type: chart } : null,
  };
};

const DAY_RELATIVES: Record<string, DayPreset> = {
  TODAY: "TODAY",
  END_OF_LAST_MONTH: "END_OF_LAST_MONTH",
  END_OF_LAST_QUARTER: "END_OF_LAST_QUARTER",
  END_OF_LAST_YEAR: "END_OF_LAST_YEAR",
};

const COMPARE_RELATIVES: Record<string, ComparePreset> = {
  SAME_DATE_LAST_MONTH: "MONTH",
  SAME_DATE_LAST_QUARTER: "QUARTER",
  SAME_DATE_LAST_YEAR: "YEAR",
};

const relativeOf = (ref: DateRef | null | undefined): string | null => ref?.relative ?? null;

/** A saved range back to the list's words: a rolling or calendar period by its dates, anything else as a fixed range. */
const periodPresetOf = (range: ReportRange | null | undefined, resolved?: { from?: string; to?: string }): {
  period: PeriodPreset;
  range: { start: string; end: string } | null;
} => {
  const from = range?.from;
  const to = range?.to;
  const f = relativeOf(from);
  const tt = relativeOf(to);
  if (tt === "TODAY" || !to) {
    if (f === "SAME_DATE_LAST_MONTH" || (f === "TODAY" && from?.offset)) return { period: "LAST_30_DAYS", range: null };
    if (f === "SAME_DATE_LAST_YEAR") return { period: "LAST_12_MONTHS", range: null };
    if (f === "START_OF_THIS_YEAR") return { period: "THIS_YEAR", range: null };
  }
  if (f === "START_OF_LAST_YEAR" && tt === "END_OF_LAST_YEAR") return { period: "LAST_YEAR", range: null };
  if (f === "START_OF_LAST_QUARTER" && tt === "END_OF_LAST_QUARTER") return { period: "LAST_QUARTER", range: null };
  const start = from?.date ?? resolved?.from;
  const end = to?.date ?? resolved?.to;
  if (start && end) return { period: "RANGE", range: { start, end } };
  return { period: "LAST_12_MONTHS", range: null };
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
    const { period, range } = periodPresetOf(time.range);
    settings.when = { ...settings.when, kind: "PERIOD", period, range };
    const step = time.range?.step;
    if (!one && step && step !== autoStep(settings.when) && step !== "WEEK") settings.split = { kind: "TIME", step };
  } else if (time?.mode === "AS_OF") {
    const r = relativeOf(time.asOf);
    if (r && DAY_RELATIVES[r]) settings.when = { ...settings.when, kind: "DAY", day: DAY_RELATIVES[r] };
    else if (time.asOf?.date) settings.when = { ...settings.when, kind: "DAY", day: "DATE", date: time.asOf.date };
  }
  const compare = time?.compareTo as DateRef | null | undefined;
  const c = relativeOf(compare);
  if (c && COMPARE_RELATIVES[c]) settings.compare = { preset: COMPARE_RELATIVES[c], date: today };
  else if (compare?.date) settings.compare = { preset: "DATE", date: compare.date };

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

/** The date a day preset falls on, for the sentence: the engine resolves the same relative dates. */
export const resolveDay = (preset: DayPreset, date: string, today: string): string => {
  const d = isoToDate(today);
  switch (preset) {
    case "TODAY":
      return today;
    case "DATE":
      return date;
    case "END_OF_LAST_MONTH":
      return dateToISO(new Date(d.getFullYear(), d.getMonth(), 0));
    case "END_OF_LAST_QUARTER":
      return dateToISO(new Date(d.getFullYear(), Math.floor(d.getMonth() / 3) * 3, 0));
    case "END_OF_LAST_YEAR":
      return dateToISO(new Date(d.getFullYear(), 0, 0));
  }
};

/** Whether the settings are ready to run: something to count, and the dates a choice needs. */
export const isComplete = (settings: EditorSettings): boolean => {
  if (!settings.measure) return false;
  if (aboutCalendars(settings.measure)) return true;
  if (settings.when.kind === "PERIOD" && settings.when.period === "RANGE" && !settings.when.range) return false;
  if (settings.when.kind === "DAY" && settings.when.day === "DATE" && !settings.when.date) return false;
  return true;
};
