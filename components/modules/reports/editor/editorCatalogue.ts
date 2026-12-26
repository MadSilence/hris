import type {
  ReportBucket,
  ReportDataset,
  ReportDatasetDTO,
  ReportFieldDTO,
  ReportMeasureDTO,
} from "@/api/modules/reports/dto";

/**
 * The editor's two long lists, in the designers' order. Only what the engine offers this reader is listed: a dataset
 * the reader may not open has no group, a measure or a field the catalogue leaves out is not shown.
 */

export const MEASURE_GROUPS = ["PEOPLE", "HIRING", "LEAVING", "TIME_OFF", "ATTENDANCE", "LIFECYCLE", "PAY", "HOLIDAYS", "YOUR_FIELDS"] as const;
export type MeasureGroup = (typeof MEASURE_GROUPS)[number];

/** The measures each group lists, by the engine's id, and the dataset they are counted in. */
export const MEASURE_CATALOGUE: Record<Exclude<MeasureGroup, "YOUR_FIELDS">, { dataset: ReportDataset; ids: readonly string[] }> = {
  PEOPLE: { dataset: "PEOPLE", ids: ["headcount", "avg_tenure", "median_tenure", "span_of_control", "transfers", "promotions"] },
  HIRING: { dataset: "PEOPLE", ids: ["hires", "rehires", "retention_rate", "early_leavers"] },
  LEAVING: { dataset: "PEOPLE", ids: ["leavers", "turnover_rate"] },
  TIME_OFF: { dataset: "TIME_OFF", ids: ["absence_days", "absence_hours", "absence_rate", "paid_days", "unpaid_days", "unpaid_hours", "sick_days", "sick_spells", "open_balance"] },
  ATTENDANCE: { dataset: "ATTENDANCE", ids: ["hours", "avg_hours_per_person", "overtime_hours", "cost"] },
  LIFECYCLE: {
    dataset: "LIFECYCLE",
    ids: ["processes_started", "processes_completed", "on_time_rate", "avg_days_to_complete", "overdue_tasks"],
  },
  PAY: {
    dataset: "SALARY",
    ids: ["monthly_salary", "avg_monthly_salary", "median_monthly_salary", "salary_changes", "people_raised", "pay_gap"],
  },
  HOLIDAYS: { dataset: "PUBLIC_HOLIDAYS", ids: ["holiday_days", "holiday_days_off", "holiday_half_days"] },
};

/** Every measure the editor has words for; a measure outside this list is never offered. */
export const KNOWN_MEASURES = Object.values(MEASURE_CATALOGUE).flatMap((group) => group.ids);

/** How a company's own number, money or date field is counted, in the list's order. Dates have only the ends. */
export const FIELD_AGGREGATES = ["avg", "sum", "median", "min", "max"] as const;
export type FieldAggregate = (typeof FIELD_AGGREGATES)[number];

export const aggregatesFor = (field: Pick<ReportFieldDTO, "type">): FieldAggregate[] =>
  field.type === "DATE" ? ["min", "max"] : [...FIELD_AGGREGATES];

export const isAggregate = (id: string): id is FieldAggregate => (FIELD_AGGREGATES as readonly string[]).includes(id);

/** The measures that count people who left: only they may be split by the reason for leaving. */
const LEAVING_MEASURES = new Set(["leavers", "turnover_rate", "early_leavers"]);

export const SPLIT_GROUPS = ["WHERE", "JOB", "PERSON", "LEAVING", "HOLIDAYS", "TIME", "YOUR_FIELDS"] as const;
export type SplitGroup = (typeof SPLIT_GROUPS)[number];

/** A system field as a split: its id, how a date or a number is grouped, and its words' key. */
export type SplitEntry = { field: string; bucket?: ReportBucket; key: SystemFieldKey };

export const SYSTEM_FIELD_KEYS = {
  "sys:department": "department",
  "sys:team": "team",
  "sys:office": "office",
  "sys:country": "country",
  "sys:legal_entity": "legalEntity",
  "sys:manager": "manager",
  "sys:job": "jobTitle",
  "sys:job_family": "jobFamily",
  "sys:level": "level",
  "sys:employment_type": "employmentType",
  "sys:status": "status",
  "sys:hire_date": "tenure",
  "sys:date_of_birth": "age",
  "sys:gender": "gender",
  "sys:person": "eachPerson",
  "sys:termination_reason": "reasonForLeaving",
  "lifecycle:doer": "whoDoesIt",
  "holiday:calendar": "holidayCalendar",
  "holiday:country": "country",
  "holiday:region": "region",
  "holiday:year": "year",
  "holiday:date": "holidayDate",
  "holiday:nominal_date": "officialDate",
  "holiday:name": "holiday",
  "holiday:half_day": "halfDay",
  "holiday:type": "holidayType",
  "holiday:origin": "holidayOrigin",
} as const;
export type SystemFieldKey = (typeof SYSTEM_FIELD_KEYS)[keyof typeof SYSTEM_FIELD_KEYS];

export const systemFieldKey = (field: string): SystemFieldKey | null =>
  (SYSTEM_FIELD_KEYS as Record<string, SystemFieldKey>)[field] ?? null;

const entry = (field: keyof typeof SYSTEM_FIELD_KEYS, bucket?: ReportBucket): SplitEntry => ({
  field,
  bucket,
  key: SYSTEM_FIELD_KEYS[field],
});

export const SPLIT_CATALOGUE: Record<Exclude<SplitGroup, "TIME" | "YOUR_FIELDS">, readonly SplitEntry[]> = {
  WHERE: [
    entry("sys:department"),
    entry("sys:team"),
    entry("sys:office"),
    entry("sys:country"),
    entry("sys:legal_entity"),
    entry("sys:manager"),
  ],
  JOB: [entry("sys:job"), entry("sys:job_family"), entry("sys:level"), entry("sys:employment_type"), entry("sys:status")],
  PERSON: [entry("sys:hire_date", "TENURE_BANDS"), entry("sys:date_of_birth", "AGE_BANDS"), entry("sys:gender"), entry("sys:person")],
  LEAVING: [entry("sys:termination_reason")],
  HOLIDAYS: [
    entry("holiday:calendar"),
    entry("holiday:year"),
    entry("holiday:country"),
    entry("holiday:region"),
    entry("holiday:type"),
    entry("holiday:origin"),
    entry("holiday:half_day"),
    entry("holiday:name"),
  ],
};

export const TIME_STEPS = ["MONTH", "QUARTER", "YEAR"] as const;
export type TimeSplit = (typeof TIME_STEPS)[number];

/** One dataset the reader may open, as the editor uses it. */
export type EditorDataset = Pick<ReportDatasetDTO, "dataset" | "fields" | "measures">;

/** A line of What to count. `field` for a company's own field. */
export type MeasureOption = {
  group: MeasureGroup;
  dataset: ReportDataset;
  id: string;
  field?: string;
  /** The company's own field's name — data, never translated. */
  fieldLabel?: string;
  measure?: ReportMeasureDTO;
};

/** The company's own fields: those it added itself. */
export const isCompanyField = (field: Pick<ReportFieldDTO, "id">): boolean => field.id.startsWith("attr:");

/**
 * What to count, grouped: each catalogue measure the reader's datasets carry, then the company's own measurable
 * fields. A group with nothing in it is not returned.
 */
export const measureOptions = (datasets: EditorDataset[]): { group: MeasureGroup; options: MeasureOption[] }[] => {
  const byDataset = new Map(datasets.map((d) => [d.dataset, d]));
  const groups: { group: MeasureGroup; options: MeasureOption[] }[] = [];
  for (const group of MEASURE_GROUPS) {
    if (group === "YOUR_FIELDS") {
      const people = byDataset.get("PEOPLE");
      const options = (people?.fields ?? [])
        .filter((f) => isCompanyField(f) && f.measurable && (f.type === "NUMBER" || f.type === "MONEY" || f.type === "DATE"))
        .map<MeasureOption>((f) => ({ group, dataset: "PEOPLE", id: aggregatesFor(f)[0], field: f.id, fieldLabel: f.label }));
      if (options.length) groups.push({ group, options });
      continue;
    }
    const { dataset, ids } = MEASURE_CATALOGUE[group];
    const offered = byDataset.get(dataset);
    if (!offered) continue;
    const measures = new Map(offered.measures.map((m) => [m.id, m]));
    const options = ids.flatMap<MeasureOption>((id) => {
      const measure = measures.get(id);
      return measure ? [{ group, dataset, id, measure }] : [];
    });
    if (options.length) groups.push({ group, options });
  }
  return groups;
};

/** A line of Split by: a field (with its bucket) or a step of time. */
export type SplitOption =
  | { group: Exclude<SplitGroup, "TIME">; kind: "FIELD"; field: string; bucket?: ReportBucket; key?: SystemFieldKey; label?: string }
  | { group: "TIME"; kind: "TIME"; step: TimeSplit };

/**
 * Split by, grouped, for a dataset and a measure: "Time" only over a period, "Leaving" only for the measures of people
 * who left, a company's own field only when it can be grouped without ranges.
 */
export const splitOptions = (
  dataset: EditorDataset | undefined,
  context: { measureId: string | null; period: boolean },
): { group: SplitGroup; options: SplitOption[] }[] => {
  const fields = new Map((dataset?.fields ?? []).filter((f) => f.groupable).map((f) => [f.id, f]));
  const groups: { group: SplitGroup; options: SplitOption[] }[] = [];
  for (const group of SPLIT_GROUPS) {
    let options: SplitOption[] = [];
    if (group === "TIME") {
      if (context.period) options = TIME_STEPS.map((step) => ({ group, kind: "TIME" as const, step }));
    } else if (group === "YOUR_FIELDS") {
      options = [...fields.values()]
        .filter((f) => isCompanyField(f) && f.type !== "DATE" && f.type !== "NUMBER" && f.type !== "MONEY")
        .map((f) => ({ group, kind: "FIELD" as const, field: f.id, label: f.label }));
    } else {
      if (group === "LEAVING" && !(context.measureId && LEAVING_MEASURES.has(context.measureId))) continue;
      options = SPLIT_CATALOGUE[group]
        .filter((e) => fields.has(e.field))
        .map((e) => ({ group, kind: "FIELD" as const, field: e.field, bucket: e.bucket, key: e.key }));
    }
    if (options.length) groups.push({ group, options });
  }
  return groups;
};
