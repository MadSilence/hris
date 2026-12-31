import type {
  ReportDatasetDTO,
  ReportDefinition,
  ReportFieldDTO,
  ReportMeasureValue,
  ReportRelativeDate,
  ReportResult,
  ReportRow,
  ReportTime,
} from "@/api/modules/reports/dto";
import { dateToISO, isoToDate } from "@/lib/date";
import { currencies, mainCurrency, measureColumns } from "../charts";

/** A ready date of the date select, or a day picked in the calendar. */
export type DateChoice = Extract<
  ReportRelativeDate,
  "TODAY" | "END_OF_LAST_MONTH" | "END_OF_LAST_QUARTER" | "END_OF_LAST_YEAR" | "SAME_DATE_LAST_YEAR"
> | { date: string };

export const DATE_CHOICES = [
  "TODAY",
  "END_OF_LAST_MONTH",
  "END_OF_LAST_QUARTER",
  "END_OF_LAST_YEAR",
  "SAME_DATE_LAST_YEAR",
] as const;

export const RANGE_CHOICES = ["LAST_30_DAYS", "LAST_3_MONTHS", "LAST_12_MONTHS", "THIS_YEAR"] as const;
export type RangeChoice = (typeof RANGE_CHOICES)[number];

/**
 * A look at the report from another side, for now: the report itself stays as saved. Each part left out keeps what
 * the report says.
 */
export type ReportView = {
  split?: string | null;
  date?: DateChoice | null;
  range?: RangeChoice | null;
  /** Count everyone rather than the people the report was narrowed to. */
  everyone?: boolean | null;
  /** Which currency money is drawn in — it changes no number, so it does not count as a changed view. */
  currency?: string | null;
};

export const isViewChanged = (view: ReportView): boolean => Boolean(view.split || view.date || view.range || view.everyone);

/** The dimension a split replaces: the first one that is not a period or a band. */
export const splitIndex = (definition: ReportDefinition): number =>
  (definition.groupBy ?? []).findIndex((d) => !d.bucket && d.field !== "sys:person");

const minusMonths = (today: string, months: number): string => {
  const d = isoToDate(today);
  d.setMonth(d.getMonth() - months);
  return dateToISO(d);
};

const rangeFrom = (choice: RangeChoice, today: string) => {
  switch (choice) {
    case "LAST_30_DAYS":
      return { relative: "SAME_DATE_LAST_MONTH" as const };
    case "LAST_3_MONTHS":
      return { date: minusMonths(today, 3) };
    case "LAST_12_MONTHS":
      return { relative: "SAME_DATE_LAST_YEAR" as const };
    case "THIS_YEAR":
      return { relative: "START_OF_THIS_YEAR" as const };
  }
};

const timeOf = (time: ReportTime | null | undefined, view: ReportView, today: string): ReportTime | null | undefined => {
  if (view.range) {
    return {
      ...time,
      mode: "RANGE",
      asOf: null,
      range: { from: rangeFrom(view.range, today), to: { relative: "TODAY" }, step: time?.range?.step ?? null },
    };
  }
  if (view.date) {
    if (view.date === "TODAY") return { ...time, mode: "LIVE", asOf: null, range: null };
    const asOf = typeof view.date === "string" ? { relative: view.date } : { date: view.date.date };
    return { ...time, mode: "AS_OF", asOf, range: null };
  }
  return time;
};

/** The definition as this view counts it. `today` is `yyyy-MM-dd`. */
export const applyView = (definition: ReportDefinition, view: ReportView, today: string): ReportDefinition => {
  let next: ReportDefinition = definition;
  const at = splitIndex(definition);
  if (view.split && at >= 0) {
    const groupBy = [...(definition.groupBy ?? [])];
    groupBy[at] = { field: view.split };
    next = { ...next, groupBy };
  }
  if (view.date || view.range) next = { ...next, time: timeOf(definition.time, view, today) };
  if (view.everyone && definition.population) next = { ...next, population: { ...definition.population, filters: [] } };
  return next;
};

/**
 * How a saved report is run in this view: a change of time alone goes as the run's override, under the saved report's
 * own id; a new split is another definition and runs as one.
 */
export const runPlan = (
  definition: ReportDefinition,
  view: ReportView,
  today: string,
): { kind: "SAVED"; time: ReportTime | null } | { kind: "UNSAVED"; definition: ReportDefinition } => {
  if (view.split || view.everyone) return { kind: "UNSAVED", definition: applyView(definition, view, today) };
  if (view.date || view.range) return { kind: "SAVED", time: timeOf(definition.time, view, today) ?? null };
  return { kind: "SAVED", time: null };
};

const SPLIT_REFS = new Set(["DEPARTMENT", "TEAM", "OFFICE", "LEGAL_ENTITY", "JOB", "JOB_FAMILY", "LEVEL"]);

/** The fields a report may be split by for a moment: names people are grouped under, one value each. */
export const splitFields = (definition: ReportDefinition, dataset: ReportDatasetDTO | undefined): ReportFieldDTO[] => {
  const at = splitIndex(definition);
  if (at < 0 || !dataset) return [];
  const others = new Set((definition.groupBy ?? []).filter((_, i) => i !== at).map((d) => d.field));
  const current = definition.groupBy?.[at]?.field;
  const fields = dataset.fields.filter(
    (f) =>
      f.groupable &&
      !f.multi &&
      !others.has(f.id) &&
      (f.id === current || (f.ref ? SPLIT_REFS.has(f.ref) : f.type === "OPTION" || f.type === "ENUM")),
  );
  return fields.some((f) => f.id === current) && fields.length > 1 ? fields : [];
};

/** Which selects the quick-change row offers: only what this report can be looked at differently by. */
export const quickChanges = (
  definition: ReportDefinition,
  result: ReportResult | undefined,
  dataset: ReportDatasetDTO | undefined,
): { split: ReportFieldDTO[]; date: boolean; range: boolean; currencies: string[]; somePeople: boolean } => {
  const mode = definition.time?.mode ?? "LIVE";
  const measureKey = result ? measureColumns(result)[0]?.key ?? "" : "";
  const list = result ? currencies(result, measureKey) : [];
  return {
    split: splitFields(definition, dataset),
    date: mode !== "RANGE" && result?.shape !== "TABLE",
    range: mode === "RANGE",
    currencies: list.length > 1 ? orderCurrencies(list, result ? mainCurrency(result, measureKey) : null) : [],
    somePeople: (definition.population?.filters?.length ?? 0) > 0,
  };
};

/** The currency most of the money is in first, the rest A–Z. */
export const orderCurrencies = (list: string[], first: string | null): string[] => {
  const rest = list.filter((c) => c !== first).sort();
  return first && list.includes(first) ? [first, ...rest] : rest;
};

const onlyCurrency = (value: ReportMeasureValue | undefined, currency: string): ReportMeasureValue | undefined =>
  Array.isArray(value) ? value.filter((a) => a.currency === currency) : value;

const rowIn = (row: ReportRow, currency: string): ReportRow => {
  const pick = (values: Record<string, ReportMeasureValue> | undefined) =>
    values
      ? Object.fromEntries(Object.entries(values).map(([k, v]) => [k, onlyCurrency(v, currency) ?? null]))
      : values;
  return { ...row, values: pick(row.values), compare: pick(row.compare) };
};

/**
 * The result with its money in one currency only — amounts are never converted or added across currencies, so a
 * different currency is a different set of figures.
 */
export const resultInCurrency = (result: ReportResult, currency: string | null | undefined): ReportResult =>
  currency
    ? { ...result, rows: result.rows.map((r) => rowIn(r, currency)), totals: result.totals ? rowIn(result.totals, currency) : undefined }
    : result;

/** A line under the header saying how this reader's numbers differ from the whole company's. */
export type EngineNote =
  | { kind: "NARROWED"; field: string; count: number }
  | { kind: "NARROWED_DATASET"; dataset: string; count: number }
  | { kind: "LEFT_OUT"; field: string }
  | { kind: "LEFT_OUT_UNNAMED"; count: number }
  | { kind: "NO_HISTORY"; field: string; from: string }
  | { kind: "GROUPS_NOT_SHOWN"; count: number };

const DATASET_NARROWING = "dataset:";

/** The engine's own words about a run: narrowed to people, a field left out, a field read before its history, groups past the limit. */
export const engineNotes = (result: ReportResult | undefined, labelOf: (field: string) => string): EngineNote[] => {
  if (!result) return [];
  const notes: EngineNote[] = [];
  for (const n of result.narrowedBy ?? []) {
    // The engine names a module's own reach "dataset:<name>": not a field, so it has no field label.
    const dataset = n.field.startsWith(DATASET_NARROWING) ? n.field.slice(DATASET_NARROWING.length) : null;
    notes.push(
      dataset
        ? { kind: "NARROWED_DATASET", dataset, count: n.includedCount }
        : { kind: "NARROWED", field: labelOf(n.field), count: n.includedCount },
    );
  }
  // A field the company turned off, or one this reader has no name for, comes back as its id: said, never shown.
  const [named, unnamed] = [true, false].map((has) => (result.droppedFields ?? []).filter((f) => (labelOf(f) !== f) === has));
  for (const f of named) notes.push({ kind: "LEFT_OUT", field: labelOf(f) });
  if (unnamed.length > 0) notes.push({ kind: "LEFT_OUT_UNNAMED", count: unnamed.length });
  const on = result.from ?? result.asOf;
  for (const c of result.coverage ?? []) {
    if (c.from && on && on < c.from) notes.push({ kind: "NO_HISTORY", field: labelOf(c.field), from: c.from });
  }
  if (result.groupsNotShown) notes.push({ kind: "GROUPS_NOT_SHOWN", count: result.groupsNotShown });
  return notes;
};

/**
 * Whether a group's number opens the people behind it: a point of a series is counted on its own day, and a public
 * holiday is not a person.
 */
export const opensPeople = (definition: ReportDefinition | null, result: ReportResult | undefined): boolean =>
  result?.shape !== "SERIES" && definition?.dataset !== "PUBLIC_HOLIDAYS";
