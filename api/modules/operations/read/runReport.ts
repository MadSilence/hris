import { errorCodes } from "@/lib/errors/codes";
import { hrisApiReportsService } from "@/api/modules/reports/services";
import { UnauthorizedError } from "@/components/clients/exceptions";
import { toActionError } from "@/lib/errors/withActionError";
import type {
  ReportAmount,
  ReportBucket,
  ReportDataset,
  ReportDateRef,
  ReportDefinition,
  ReportMeasureValue,
  ReportResult,
  ReportRow,
  ReportShape,
  ReportStep,
  ReportTime,
} from "@/api/modules/reports/dto";
import { healthRefusal } from "./reportHealth";
import { NOT_VISIBLE, type Operation, type PropertySchema } from "../operation";
import {
  MEASURE_SCHEMA,
  POPULATION_SCHEMA,
  DATE_REF_WORDS,
  parseDateRef,
  toMeasure,
  toPopulation,
  unreadableFilter,
  type MeasureArg,
  type PopulationArgs,
} from "./reportDefinition";

/** At most this many cells reach the model; the counts of rows and columns say what was left out. */
export const CELL_LIMIT = 50;

/** Java's own ceiling for a report's rows: asked for whole, so the row count said beside the cut is the true one. */
const ROW_CEILING = 500;

const SHAPES = ["AGGREGATE", "SERIES", "FLOW"] as const satisfies readonly ReportShape[];
const BUCKETS = ["MONTH", "QUARTER", "YEAR", "TENURE_BANDS", "AGE_BANDS"] as const satisfies readonly ReportBucket[];
const STEPS = ["WEEK", "MONTH", "QUARTER", "YEAR"] as const satisfies readonly ReportStep[];

export type ReportArgs = PopulationArgs & {
  shape?: (typeof SHAPES)[number];
  measures: MeasureArg[];
  groupBy?: { field: string; bucket?: (typeof BUCKETS)[number] }[];
  asOf?: string;
  from?: string;
  to?: string;
  step?: (typeof STEPS)[number];
  compareTo?: string;
};

const invalid = (message: string) => ({ error: { code: "INVALID_ARGUMENTS", message } });

const DATES = ["asOf", "from", "to", "compareTo"] as const;

/** How a change to an open report says its comparison goes. */
export const NO_COMPARISON = "NONE";

const timeOf = (args: ReportArgs): ReportTime | string => {
  const range = args.from !== undefined || args.to !== undefined;
  if (range && args.asOf) return "Give a date or a range, not both.";
  if (range && (!args.from || !args.to)) return "A range needs both from and to.";
  const read: Partial<Record<(typeof DATES)[number], ReportDateRef>> = {};
  for (const key of DATES) {
    const text = args[key];
    if (!text || (key === "compareTo" && text === NO_COMPARISON)) continue;
    const ref = parseDateRef(text);
    if (!ref) return `The date "${text}" cannot be read. Give ${DATE_REF_WORDS}`;
    read[key] = ref;
  }
  const compareTo = read.compareTo ?? null;
  if (range) return { mode: "RANGE", range: { from: read.from, to: read.to, step: args.step ?? null }, compareTo };
  if (read.asOf) return { mode: "AS_OF", asOf: read.asOf, compareTo };
  return { mode: "LIVE", compareTo };
};

/** A hidden small-group figure is withheld, not zero, and is said so. */
const values = (row: ReportRow, of: Record<string, ReportMeasureValue> | undefined) =>
  of &&
  Object.fromEntries(Object.entries(of).map(([key, v]) => [key, row.suppressed?.includes(key) ? NOT_VISIBLE : v]));

const rowView = (row: ReportRow) => ({
  group: row.dimensions?.map((c) => ({ value: c.value ?? null, label: c.label ?? null })) ?? [],
  values: values(row, row.values) ?? {},
  ...(row.compare ? { compare: values(row, row.compare) } : {}),
  people: row.people ?? null,
});

/**
 * What the groups cut from the answer add up to, for each measure that adds up: null when one of them is hidden or was
 * already past the report's own limit, since the sum would then be short.
 */
const cutSums = (result: ReportResult, cut: ReportRow[]): Record<string, ReportMeasureValue> =>
  Object.fromEntries(
    result.columns
      .filter((c) => c.kind === "MEASURE" && c.additive)
      .map(({ key }) => {
        if (result.groupsNotShown || cut.some((row) => row.suppressed?.includes(key))) return [key, null];
        const amounts = cut.flatMap<ReportAmount>((row) => (Array.isArray(row.values?.[key]) ? row.values[key] : []));
        if (amounts.length === 0) return [key, cut.reduce((sum, row) => sum + (typeof row.values?.[key] === "number" ? row.values[key] : 0), 0)];
        const byCurrency = new Map<string, number>();
        for (const a of amounts) byCurrency.set(a.currency, (byCurrency.get(a.currency) ?? 0) + a.amount);
        return [key, [...byCurrency].map(([currency, amount]) => ({ currency, amount }))];
      }),
  );

/**
 * The result cut to {@link CELL_LIMIT} cells, with everything the report says about itself — who it could not count,
 * where history starts, which fields it left out — kept as fields, so the model says them rather than drops them.
 */
export const reportView = (result: ReportResult) => {
  const measures = result.columns.filter((c) => c.kind === "MEASURE").length;
  const perRow = Math.max(1, result.columns.length + (result.compareTo ? measures : 0));
  const totalRows = result.rows.length + (result.groupsNotShown ?? 0);
  const shown = result.rows.slice(0, Math.max(1, Math.floor(CELL_LIMIT / perRow)));
  return {
    shape: result.shape,
    timeMode: result.timeMode ?? null,
    asOf: result.asOf ?? null,
    from: result.from ?? null,
    to: result.to ?? null,
    compareTo: result.compareTo ?? null,
    columns: result.columns.map((c) => ({ key: c.key, label: c.label, kind: c.kind, percent: c.percent ?? false, additive: c.additive ?? false })),
    rows: shown.map(rowView),
    totalRows,
    totalColumns: result.columns.length,
    truncated: shown.length < totalRows,
    groupsNotShown: result.groupsNotShown ?? 0,
    cutSums: shown.length < totalRows ? cutSums(result, result.rows.slice(shown.length)) : null,
    totals: result.totals ? rowView(result.totals) : null,
    people: result.total ?? null,
    narrowedBy: result.narrowedBy ?? [],
    coverage: result.coverage ?? [],
    droppedFields: result.droppedFields ?? [],
  };
};

/** What a report is given, as run_report and propose_report both take it. */
export const REPORT_PROPERTIES: Record<string, PropertySchema> = {
  ...POPULATION_SCHEMA,
  shape: { type: "string", enum: SHAPES, description: "AGGREGATE when not given." },
  measures: { type: "array", items: MEASURE_SCHEMA, maxItems: 10 },
  groupBy: {
    type: "array",
    maxItems: 2,
    items: {
      type: "object",
      properties: {
        field: { type: "string", maxLength: 100, description: "A groupable field id from list_report_fields." },
        bucket: { type: "string", enum: BUCKETS, description: "Needed for a date field." },
      },
      required: ["field"],
      additionalProperties: false,
    },
  },
  asOf: { type: "string", maxLength: 40, description: `Run on this past date instead of today: ${DATE_REF_WORDS}` },
  from: { type: "string", maxLength: 40, description: "The first day of a range, written as asOf is." },
  to: { type: "string", maxLength: 40, description: "Its last day, written as asOf is." },
  step: { type: "string", enum: STEPS },
  compareTo: { type: "string", maxLength: 40, description: "A second date shown beside each figure, written as asOf is." },
};

/** The definition these arguments compose, or the sentence that says why they compose none. */
export const reportDefinitionOf = (args: ReportArgs): { definition: ReportDefinition } | { problem: string } => {
  const population = toPopulation(args);
  if ("unreadable" in population) return { problem: unreadableFilter(population.unreadable).error.message };
  const time = timeOf(args);
  if (typeof time === "string") return { problem: time };
  return {
    definition: {
      ...population.definition,
      shape: args.shape ?? "AGGREGATE",
      groupBy: (args.groupBy ?? []).map((d) => ({ field: d.field, bucket: d.bucket ?? null })),
      measures: args.measures.map(toMeasure),
      time,
    },
  };
};

/** A report composed as a definition — never a query — and run with the asker's rights. */
export const runReport = {
  name: "run_report",
  description:
    "Runs a report: measures (from list_report_fields) over a dataset, grouped by up to two fields, live, on a past date (asOf) " +
    "or over a range (from, to; a SERIES needs a step). A FLOW report takes flow measures over a range. Returns at most 50 cells " +
    "with the total row and column counts; groupsNotShown counts groups the report itself left out, though the totals include them; narrowedBy names fields that limited the report to the people you may see them on, " +
    "coverage where a field's history starts — say both aloud.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "switched",
  inputSchema: {
    type: "object",
    properties: REPORT_PROPERTIES,
    required: ["measures"],
    additionalProperties: false,
  },
  handler: async (args) => {
    const refusal = await healthRefusal(args);
    if (refusal) return refusal;
    const built = reportDefinitionOf(args);
    if ("problem" in built) return invalid(built.problem);
    try {
      return reportView(await hrisApiReportsService.run({ ...built.definition, limit: ROW_CEILING }));
    } catch (error) {
      if (error instanceof UnauthorizedError) throw error;
      const refusal = await toActionError(error, "operation run_report");
      if (!refusal.code || !MEASURE_REFUSALS.has(refusal.code)) throw error;
      const message = refusal.errorMessage ?? "The report was refused.";
      return { error: { code: refusal.code, message: `${message} ${await measuresSentence(built.definition.dataset ?? "PEOPLE")}` } };
    }
  },
} satisfies Operation<ReportArgs>;

/** Refusals of a measure — unknown to the dataset, or of the wrong kind for the shape. */
const MEASURE_REFUSALS = new Set<string>([
  errorCodes.report.INVALID_DEFINITION,
  errorCodes.report.UNKNOWN_MEASURE,
  errorCodes.report.NO_MEASURES,
  errorCodes.report.TOO_MANY_MEASURES,
]);

/**
 * The dataset's measures beside the refusal: without them a model guesses another name and is refused again, three
 * times over, rather than calling list_report_fields.
 */
export const measuresSentence = async (dataset: ReportDataset): Promise<string> => {
  try {
    const catalogue = await hrisApiReportsService.datasets(dataset);
    const list = catalogue.measures.map((m) => `${m.id} (${m.kind.toLowerCase()})`).join(", ");
    return `The measures of ${dataset} are: ${list}. A FLOW report takes flow measures only.`;
  } catch {
    return "Call list_report_fields for the measures this dataset has.";
  }
};
