import type { ReportDefinition, ReportResult } from "@/api/modules/reports/dto";
import { CHART_SIZES, type ChartData, type ChartKind, type ChartSize, type ChartTable, type ChartValue } from "./chartModel";
import { foldRows, foldStacked, mainCurrency, pivot, pivotPair, tableOf, timeAxis, valueOf } from "./chartData";
import { chooseChart, dimensionKinds, measureColumns } from "./chooseChart";

/** How a number compares: against its compare-to date, or the first step of its own series. */
export type NumberChange = { delta: number; against: "YEAR_AGO" | "DATE"; date?: string };

export type BuiltChart =
  | { kind: "TABLE"; table: ChartTable }
  | {
      kind: "NUMBER";
      value: ChartValue;
      unit: ChartData["unit"];
      currency?: string;
      measureLabel: string;
      change?: NumberChange;
      spark?: ChartData;
      bars?: ChartData;
    }
  | { kind: Exclude<ChartKind, "TABLE" | "NUMBER">; data: ChartData; measureKeys: string[] };

const DAY = 86_400_000;

const isoDays = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);

/** A compare date about a year before the run's own date reads "vs a year ago"; any other, "vs {date}". */
const againstOf = (result: ReportResult): NumberChange["against"] => {
  const on = result.asOf ?? result.to;
  if (!result.compareTo || !on) return "DATE";
  const days = isoDays(result.compareTo, on);
  return days >= 360 && days <= 370 ? "YEAR_AGO" : "DATE";
};

const buildNumber = (definition: ReportDefinition | null | undefined, result: ReportResult, size: ChartSize): BuiltChart => {
  const measures = measureColumns(result);
  const measure = measures[0];
  const key = measure?.key ?? "";
  const currency = mainCurrency(result, key);
  const kinds = dimensionKinds(definition, result);
  const unit: ChartData["unit"] = currency ? "money" : measure?.percent ? "percent" : "number";
  const base = { kind: "NUMBER" as const, unit, currency: currency ?? undefined, measureLabel: measure?.label ?? "" };

  if (kinds.length === 0) {
    const row = result.rows[0] ?? result.totals;
    const value = valueOf(row, key, currency);
    const before = row?.compare ? valueOf(row, key, currency, "compare") : null;
    const change =
      before && before.value !== null && value.value !== null
        ? { delta: value.value - before.value, against: againstOf(result), date: result.compareTo }
        : undefined;
    return { ...base, value, change };
  }

  if (kinds[0] === "TIME") {
    const spark = pivot(result, { axis: 0, measureKey: key });
    const values = spark.series[0]?.values ?? [];
    const last = [...values].reverse().find((v) => v.value !== null) ?? { value: null, suppressed: false };
    const first = values.find((v) => v.value !== null);
    const span = result.from && result.to ? isoDays(result.from, result.to) : 0;
    const change =
      first && first !== last && first.value !== null && last.value !== null
        ? { delta: last.value - first.value, against: span >= 330 && span <= 370 ? ("YEAR_AGO" as const) : ("DATE" as const), date: result.from }
        : undefined;
    return { ...base, value: last, change, spark };
  }

  const bars = foldRows(pivot(result, { axis: 0, measureKey: key }), CHART_SIZES[size].rows, measure?.additive ?? false);
  const value = bars.total ?? valueOf(result.totals, key, currency);
  return { ...base, value, bars: { ...bars, total: undefined } };
};

/** A report's result made ready to draw: which chart, and its data laid out and folded for the size. */
export const buildChart = (
  definition: ReportDefinition | null | undefined,
  result: ReportResult,
  size: ChartSize = "card",
  kind: ChartKind = chooseChart(definition, result, size),
): BuiltChart => {
  const limits = CHART_SIZES[size];
  const [first] = measureColumns(result);
  const measureKey = first?.key ?? "";
  const additive = first?.additive ?? false;
  switch (kind) {
    case "TABLE":
      return { kind, table: tableOf(result) };
    case "NUMBER":
      return buildNumber(definition, result, size);
    case "BARS":
      return { kind, data: foldRows(pivot(result, { axis: 0 }), limits.rows, additive), measureKeys: [measureKey] };
    case "DONUT":
      return { kind, data: foldRows(pivot(result, { axis: 0 }), limits.donutParts, additive), measureKeys: [measureKey] };
    case "COLUMNS":
    case "LINE":
      return { kind, data: pivot(result, { axis: 0 }), measureKeys: [measureKey] };
    case "TWO_SIDED_BARS":
      return { kind, data: pivotPair(result), measureKeys: measureColumns(result).slice(0, 2).map((m) => m.key) };
    case "STACKED_BARS":
      return { kind, data: foldStacked(pivot(result, { axis: 0 }), limits.stackRows), measureKeys: [measureKey] };
    case "MULTI_LINE":
    case "HEAT_MAP":
      return { kind, data: pivot(result, { axis: timeAxis(definition, result) }), measureKeys: [measureKey] };
  }
};
