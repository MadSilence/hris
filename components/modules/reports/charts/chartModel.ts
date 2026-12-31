import type { FigureUnit } from "@/lib/figureFormat";

/** The ten ways a report is drawn. noddo picks one from the data; the definition's hint may ask for another that fits. */
export type ChartKind =
  | "NUMBER"
  | "BARS"
  | "COLUMNS"
  | "LINE"
  | "MULTI_LINE"
  | "STACKED_BARS"
  | "TWO_SIDED_BARS"
  | "DONUT"
  | "HEAT_MAP"
  | "TABLE";

export const CHART_KINDS: readonly ChartKind[] = [
  "NUMBER",
  "BARS",
  "COLUMNS",
  "LINE",
  "MULTI_LINE",
  "STACKED_BARS",
  "TWO_SIDED_BARS",
  "DONUT",
  "HEAT_MAP",
  "TABLE",
];

/** Where a chart stands: a report card, the opened report, a Home widget. */
export type ChartSize = "card" | "window" | "widget";

export type ChartSizeSpec = {
  /** The chart's own height, legend excluded. */
  height: number;
  /** Bars and names before the rest folds into "Other". */
  rows: number;
  /** Stacked rows before "Other". */
  stackRows: number;
  /** Lines drawn at once; more groups make a heat map. */
  lines: number;
  /** Table rows shown before the fade. */
  tableRows: number;
  /** Heat-map rows. */
  heatRows: number;
  /** A donut's parts before the rest folds into "Other" — as many as its table beside the ring has room for. */
  donutParts: number;
};

/** A card and a widget never scroll: they show the biggest rows and fold the rest; the opened report lists more. */
export const CHART_SIZES: Record<ChartSize, ChartSizeSpec> = {
  card: { height: 200, rows: 6, stackRows: 5, lines: 4, tableRows: 6, heatRows: 6, donutParts: 6 },
  // The opened report draws nine groups whole; a tenth folds the two smallest into "Other", never one alone. Its table
  // under the chart lists every group.
  window: { height: 360, rows: 9, stackRows: 12, lines: 4, tableRows: 20, heatRows: 14, donutParts: 10 },
  widget: { height: 160, rows: 4, stackRows: 4, lines: 3, tableRows: 4, heatRows: 4, donutParts: 4 },
};

export type ChartUnit = FigureUnit;

/** A figure as drawn: the number that sizes its mark, or a figure hidden for a small group. */
export type ChartValue = {
  value: number | null;
  suppressed: boolean;
};

export type ChartCategory = {
  key: string;
  label: string;
  /** A folded "Other": how many groups it holds. */
  folded?: number;
  /** The group's second line, as codes (`useGroupDetail` words them). */
  detail?: string[];
};

export type ChartSeries = {
  key: string;
  label: string;
  /** One per category, in the categories' order. */
  values: ChartValue[];
};

/**
 * One measure laid out for drawing: the categories along one axis (names, bands or periods) and a series per group
 * of the second dimension — one series when there is none.
 */
export type ChartData = {
  categories: ChartCategory[];
  series: ChartSeries[];
  /** The same measure on the compare-to date, aligned to the categories ("a year earlier"). */
  compare?: ChartValue[];
  /** The whole, each person once — written above the values when the parts add up to it. */
  total?: ChartValue;
  measureLabel: string;
  unit: ChartUnit;
  /** Money's currency: a chart shows one currency, never a sum across them. */
  currency?: string;
};

/** A table's column and cells, as the result gave them. */
export type ChartTableColumn = { key: string; label: string; type?: string };
export type ChartTableRow = { key: string; name: string | null; cells: Record<string, string> };
export type ChartTable = { columns: ChartTableColumn[]; rows: ChartTableRow[]; total: number };

/** The categorical set, in its fixed order — never cycled; a seventh group is "Other" in grey. */
export const SERIES_BG = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5", "bg-chart-6"] as const;
export const SERIES_STROKE = [
  "stroke-chart-1",
  "stroke-chart-2",
  "stroke-chart-3",
  "stroke-chart-4",
  "stroke-chart-5",
  "stroke-chart-6",
] as const;
export const SERIES_FILL = ["fill-chart-1", "fill-chart-2", "fill-chart-3", "fill-chart-4", "fill-chart-5", "fill-chart-6"] as const;

/** The heat map's five steps of the accent. */
export const SEQ_BG = ["bg-chart-seq-1", "bg-chart-seq-2", "bg-chart-seq-3", "bg-chart-seq-4", "bg-chart-seq-5"] as const;

export const seriesBg = (index: number): string => SERIES_BG[index] ?? "bg-chart-other";
export const seriesStroke = (index: number): string => SERIES_STROKE[index] ?? "stroke-chart-other";
export const seriesFill = (index: number): string => SERIES_FILL[index] ?? "fill-chart-other";

/** The biggest figure among the values — the leader drawn in the accent. -1 when none is a number. */
export const leaderIndex = (values: ChartValue[]): number => {
  let best = -1;
  values.forEach((v, i) => {
    if (v.value === null) return;
    if (best < 0 || v.value > (values[best].value ?? -Infinity)) best = i;
  });
  return best;
};

/** Which of five steps a value takes between the lowest and the highest. */
export const heatStep = (value: number, min: number, max: number): number => {
  if (max <= min) return 2;
  const share = (value - min) / (max - min);
  return Math.min(4, Math.max(0, Math.floor(share * 5)));
};
