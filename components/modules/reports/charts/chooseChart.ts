import type { ReportColumn, ReportDefinition, ReportResult } from "@/api/modules/reports/dto";
import { CHART_KINDS, CHART_SIZES, type ChartKind, type ChartSize } from "./chartModel";

/** What a dimension is along a chart's axis: periods, bands with an order (tenure, age), or names. */
export type DimensionKind = "TIME" | "ORDERED" | "NAMES";

const TIME_BUCKETS = new Set(["MONTH", "QUARTER", "YEAR"]);

/** Two opposite flows over time: drawn joined above the line, left below it. */
const OPPOSITE_PAIRS: readonly (readonly [string, string])[] = [
  ["hires", "leavers"],
  ["processes_started", "processes_completed"],
];

export const dimensionColumns = (result: ReportResult): ReportColumn[] =>
  result.columns.filter((c) => c.kind === "DIMENSION");

export const measureColumns = (result: ReportResult): ReportColumn[] => result.columns.filter((c) => c.kind === "MEASURE");

/** A series' first column is its period; a bucketed field is a period when bucketed by month, quarter or year. */
export const dimensionKinds = (definition: ReportDefinition | null | undefined, result: ReportResult): DimensionKind[] =>
  dimensionColumns(result).map((column) => {
    if (column.key === "period" || column.type === "DATE") return "TIME";
    if (column.type === "BUCKET") {
      const dimension = definition?.groupBy?.find((d) => d.field === column.key);
      return dimension?.bucket && TIME_BUCKETS.has(dimension.bucket) ? "TIME" : "ORDERED";
    }
    return "NAMES";
  });

const distinctValues = (result: ReportResult, index: number): number => {
  const seen = new Set<string>();
  for (const row of result.rows) seen.add(String(row.dimensions?.[index]?.value ?? row.dimensions?.[index]?.label ?? ""));
  return seen.size;
};

const isOppositePair = (measures: ReportColumn[]): boolean =>
  measures.length >= 2 &&
  OPPOSITE_PAIRS.some(([up, down]) => measures[0].key === up && measures[1].key === down);

/**
 * The definition's chart hint, read loosely: the engine never reads it, and older definitions say BAR, LINE or PIE.
 * Null when it names nothing this screen draws.
 */
export const chartHint = (raw: string | null | undefined): ChartKind | "BAR" | null => {
  if (!raw) return null;
  const name = raw.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "_");
  if ((CHART_KINDS as readonly string[]).includes(name)) return name as ChartKind;
  switch (name) {
    case "BAR":
    case "HBAR":
      return "BAR";
    case "COLUMN":
    case "VBAR":
      return "COLUMNS";
    case "PIE":
    case "RING":
      return "DONUT";
    case "KPI":
    case "STAT":
    case "SINGLE":
      return "NUMBER";
    case "LINES":
    case "MULTILINE":
      return "MULTI_LINE";
    case "STACKED":
    case "STACKED_BAR":
      return "STACKED_BARS";
    case "HEATMAP":
      return "HEAT_MAP";
    case "DIVERGING":
    case "TWO_SIDED":
    case "TWO_SIDED_BAR":
      return "TWO_SIDED_BARS";
    default:
      return null;
  }
};

/** What the data itself asks for, with no hint. */
const natural = (
  definition: ReportDefinition | null | undefined,
  result: ReportResult,
  size: ChartSize,
): ChartKind => {
  const kinds = dimensionKinds(definition, result);
  const measures = measureColumns(result);
  if (kinds.length === 0) return "NUMBER";
  if (kinds.length === 1) {
    if (kinds[0] === "TIME") {
      if (isOppositePair(measures) || (result.shape === "FLOW" && measures.length === 2)) return "TWO_SIDED_BARS";
      return result.shape === "SERIES" ? "LINE" : "COLUMNS";
    }
    return kinds[0] === "ORDERED" ? "COLUMNS" : "BARS";
  }
  if (kinds.length === 2) {
    const time = kinds.indexOf("TIME");
    if (time < 0) return "STACKED_BARS";
    const groups = distinctValues(result, time === 0 ? 1 : 0);
    return groups <= CHART_SIZES[size].lines ? "MULTI_LINE" : "HEAT_MAP";
  }
  return "TABLE";
};

/**
 * The chart a report is drawn as. A table of people is always a table; otherwise the hint wins when the data fits
 * it — a donut only for two or three parts, several lines only up to the size's limit — and the data's own choice
 * when it does not.
 */
export const chooseChart = (
  definition: ReportDefinition | null | undefined,
  result: ReportResult,
  size: ChartSize = "card",
): ChartKind => {
  const measures = measureColumns(result);
  if (result.shape === "TABLE" || measures.length === 0) return "TABLE";

  const kinds = dimensionKinds(definition, result);
  const fallback = natural(definition, result, size);
  const hint = chartHint(definition?.chart?.type);
  if (hint === null) return fallback;

  const one = kinds.length === 1;
  const two = kinds.length === 2;
  const time = kinds.indexOf("TIME");
  switch (hint) {
    case "BAR":
      if (!one) return fallback;
      return kinds[0] === "NAMES" ? "BARS" : fallback === "TWO_SIDED_BARS" ? fallback : "COLUMNS";
    case "BARS":
    case "COLUMNS":
      return one ? hint : fallback;
    case "DONUT": {
      if (!one || kinds[0] !== "NAMES") return fallback;
      const parts = result.rows.length;
      return parts >= 2 && parts <= 3 ? "DONUT" : "BARS";
    }
    case "LINE":
      return one && kinds[0] === "TIME" ? "LINE" : fallback;
    case "MULTI_LINE":
      if (!two || time < 0) return fallback;
      return distinctValues(result, time === 0 ? 1 : 0) <= CHART_SIZES[size].lines ? "MULTI_LINE" : "HEAT_MAP";
    case "HEAT_MAP":
    case "STACKED_BARS":
      return two ? hint : fallback;
    case "TWO_SIDED_BARS":
      return one && measures.length >= 2 ? hint : fallback;
    case "NUMBER":
      return kinds.length <= 1 ? "NUMBER" : fallback;
    case "TABLE":
      return fallback;
  }
};
