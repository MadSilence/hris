import {
  isSuppressed,
  type ReportAmount,
  type ReportColumn,
  type ReportDefinition,
  type ReportMeasureValue,
  type ReportResult,
  type ReportRow,
} from "@/api/modules/reports/dto";
import type { ChartCategory, ChartData, ChartSeries, ChartTable, ChartUnit, ChartValue } from "./chartModel";
import { dimensionKinds, measureColumns } from "./chooseChart";

/**
 * Measures whose parts add up to the whole: a group's count, a sum of hours or money. Only these fold into "Other"
 * by adding, and only these write their total above the values — a rate or an average does neither.
 */
const ADDITIVE = new Set([
  "headcount",
  "count",
  "sum",
  "hires",
  "rehires",
  "leavers",
  "early_leavers",
  "transfers",
  "promotions",
  "absence_days",
  "absence_hours",
  "paid_days",
  "unpaid_days",
  "unpaid_hours",
  "sick_days",
  "sick_spells",
  "open_balance",
  "pending_requests",
  "hours",
  "cost",
  "processes_started",
  "processes_completed",
  "overdue_tasks",
  "monthly_salary",
  "salary_changes",
  "reviews_shared",
]);

const measureId = (key: string) => key.split(":")[0];

export const isAdditive = (measureKey: string): boolean => ADDITIVE.has(measureId(measureKey));

const isMoney = (value: ReportMeasureValue | undefined): value is ReportAmount[] => Array.isArray(value);

/**
 * The currency a chart is drawn in: money is never added across currencies, so a chart shows one — the one with
 * the most money in it. Null when the measure is not money.
 */
export const mainCurrency = (result: ReportResult, measureKey: string): string | null => {
  const sums = new Map<string, number>();
  const add = (value: ReportMeasureValue | undefined) => {
    if (!isMoney(value)) return;
    for (const a of value) sums.set(a.currency, (sums.get(a.currency) ?? 0) + Math.abs(a.amount));
  };
  for (const row of result.rows) add(row.values?.[measureKey]);
  add(result.totals?.values?.[measureKey]);
  let best: string | null = null;
  for (const [currency, sum] of sums) if (best === null || sum > (sums.get(best) ?? 0)) best = currency;
  return best;
};

/** Every currency a money measure holds — the card says the one it shows; the window offers the rest. */
export const currencies = (result: ReportResult, measureKey: string): string[] => {
  const seen = new Set<string>();
  for (const row of result.rows) {
    const value = row.values?.[measureKey];
    if (isMoney(value)) value.forEach((a) => seen.add(a.currency));
  }
  return [...seen];
};

export const valueOf = (
  row: ReportRow | undefined,
  measureKey: string,
  currency: string | null,
  from: "values" | "compare" = "values",
): ChartValue => {
  if (!row) return { value: null, suppressed: false };
  if (from === "values" && isSuppressed(row, measureKey)) return { value: null, suppressed: true };
  const raw = row[from]?.[measureKey];
  if (raw === null || raw === undefined) return { value: null, suppressed: false };
  if (typeof raw === "number") return { value: raw, suppressed: false };
  const amount = raw.find((a) => a.currency === currency);
  return { value: amount ? amount.amount : null, suppressed: false };
};

const unitOf = (column: ReportColumn | undefined, currency: string | null): ChartUnit =>
  currency ? "money" : column?.percent ? "percent" : "number";

const cellKey = (row: ReportRow, index: number): string => {
  const cell = row.dimensions?.[index];
  return String(cell?.value ?? cell?.label ?? "");
};

const cellLabel = (row: ReportRow, index: number): string => {
  const cell = row.dimensions?.[index];
  return cell?.label ?? (cell?.value === null || cell?.value === undefined ? "" : String(cell.value));
};

export type PivotOptions = {
  /** The dimension along the axis; the other one, if any, makes the series. */
  axis: number;
  /** Which measure; the first when absent. */
  measureKey?: string;
};

/** A result laid out for one measure: the axis dimension's values in their order, one series per other group. */
export const pivot = (result: ReportResult, options: PivotOptions): ChartData => {
  const measures = measureColumns(result);
  const column = measures.find((m) => m.key === options.measureKey) ?? measures[0];
  const measureKey = column?.key ?? "";
  const currency = mainCurrency(result, measureKey);
  const dims = result.columns.filter((c) => c.kind === "DIMENSION").length;
  const groupAt = dims === 2 ? (options.axis === 0 ? 1 : 0) : -1;

  const categories: ChartCategory[] = [];
  const categoryIndex = new Map<string, number>();
  const series: ChartSeries[] = [];
  const seriesIndex = new Map<string, number>();
  const compare: ChartValue[] = [];
  let hasCompare = false;

  for (const row of result.rows) {
    const key = cellKey(row, options.axis);
    if (!categoryIndex.has(key)) {
      categoryIndex.set(key, categories.length);
      const detail = row.dimensions?.[options.axis]?.detail;
      categories.push({ key, label: cellLabel(row, options.axis), ...(detail?.length ? { detail } : {}) });
    }
    const groupKey = groupAt >= 0 ? cellKey(row, groupAt) : measureKey;
    if (!seriesIndex.has(groupKey)) {
      seriesIndex.set(groupKey, series.length);
      series.push({ key: groupKey, label: groupAt >= 0 ? cellLabel(row, groupAt) : column?.label ?? "", values: [] });
    }
  }
  for (const s of series) s.values = categories.map(() => ({ value: null, suppressed: false }));
  categories.forEach(() => compare.push({ value: null, suppressed: false }));

  for (const row of result.rows) {
    const c = categoryIndex.get(cellKey(row, options.axis)) ?? 0;
    const s = seriesIndex.get(groupAt >= 0 ? cellKey(row, groupAt) : measureKey) ?? 0;
    series[s].values[c] = valueOf(row, measureKey, currency);
    if (groupAt < 0 && row.compare && measureKey in row.compare) {
      hasCompare = true;
      compare[c] = valueOf(row, measureKey, currency, "compare");
    }
  }

  const total = result.totals && isAdditive(measureKey) ? valueOf(result.totals, measureKey, currency) : undefined;
  return {
    categories,
    series,
    compare: hasCompare ? compare : undefined,
    total: total && total.value !== null ? total : undefined,
    measureLabel: column?.label ?? "",
    unit: unitOf(column, currency),
    currency: currency ?? undefined,
  };
};

/** Two measures over one axis — joined and left — as two series. */
export const pivotPair = (result: ReportResult): ChartData => {
  const measures = measureColumns(result).slice(0, 2);
  const first = pivot(result, { axis: 0, measureKey: measures[0]?.key });
  const second = measures[1] ? pivot(result, { axis: 0, measureKey: measures[1].key }) : null;
  return {
    ...first,
    total: undefined,
    series: second ? [first.series[0], { ...second.series[0], label: measures[1].label }] : first.series,
  };
};

/** A hidden group folded into "Other" hides the sum too: added as zero it would read as nobody, left out as too few. */
const foldValues = (values: (ChartValue | undefined)[]): ChartValue =>
  values.some((v) => v?.suppressed)
    ? { value: null, suppressed: true }
    : { value: values.reduce((sum, v) => sum + (v?.value ?? 0), 0), suppressed: false };

/**
 * Names sorted from the biggest, the rest folded into "Other · {n}" — added up only for a measure whose parts add
 * up; a rate is cut to the biggest instead.
 */
export const foldRows = (data: ChartData, limit: number, measureKey: string): ChartData => {
  const series = data.series[0];
  if (!series) return data;
  const order = data.categories
    .map((category, i) => ({ category, value: series.values[i] }))
    .sort((a, b) => (b.value.value ?? -Infinity) - (a.value.value ?? -Infinity));
  if (order.length <= limit) {
    return { ...data, categories: order.map((o) => o.category), series: [{ ...series, values: order.map((o) => o.value) }] };
  }
  if (!isAdditive(measureKey)) {
    const kept = order.slice(0, limit);
    return { ...data, categories: kept.map((o) => o.category), series: [{ ...series, values: kept.map((o) => o.value) }] };
  }
  const kept = order.slice(0, limit - 1);
  const rest = order.slice(limit - 1);
  const other = foldValues(rest.map((o) => o.value));
  return {
    ...data,
    categories: [...kept.map((o) => o.category), { key: "__other", label: "", folded: rest.length }],
    series: [{ ...series, values: [...kept.map((o) => o.value), other] }],
  };
};

/** Stacked rows: the biggest by their sum, the rest added into one "Other" row. */
export const foldStacked = (data: ChartData, limit: number): ChartData => {
  const sums = data.categories.map((_, i) => data.series.reduce((sum, s) => sum + (s.values[i]?.value ?? 0), 0));
  const order = data.categories.map((_, i) => i).sort((a, b) => sums[b] - sums[a]);
  if (order.length <= limit) {
    return {
      ...data,
      categories: order.map((i) => data.categories[i]),
      series: data.series.map((s) => ({ ...s, values: order.map((i) => s.values[i]) })),
    };
  }
  const kept = order.slice(0, limit - 1);
  const rest = order.slice(limit - 1);
  return {
    ...data,
    categories: [...kept.map((i) => data.categories[i]), { key: "__other", label: "", folded: rest.length }],
    series: data.series.map((s) => ({
      ...s,
      values: [
        ...kept.map((i) => s.values[i]),
        foldValues(rest.map((i) => s.values[i])),
      ],
    })),
  };
};

/** The axis of a two-dimension chart over time is the period; of anything else, the first dimension. */
export const timeAxis = (definition: ReportDefinition | null | undefined, result: ReportResult): number => {
  const time = dimensionKinds(definition, result).indexOf("TIME");
  return time < 0 ? 0 : time;
};

const NAME_FIELDS = ["sys:full_name", "sys:name", "sys:person", "sys:display_name"];
const FIRST = "sys:first_name";
const LAST = "sys:last_name";

/** A table of people: the person's name first (with the avatar), then the other columns as the result wrote them. */
export const tableOf = (result: ReportResult): ChartTable => {
  const fieldColumns = result.columns.filter((c) => c.kind === "FIELD");
  const nameKeys = new Set([...NAME_FIELDS, FIRST, LAST].filter((k) => fieldColumns.some((c) => c.key === k)));
  const text = (row: ReportRow, key: string) => {
    const cell = row.fields?.[key];
    return cell?.label ?? (cell?.value === null || cell?.value === undefined ? "" : String(cell.value));
  };
  const rows = result.rows.map((row, i) => {
    const whole = NAME_FIELDS.find((k) => nameKeys.has(k));
    const name = whole
      ? text(row, whole)
      : [nameKeys.has(FIRST) ? text(row, FIRST) : "", nameKeys.has(LAST) ? text(row, LAST) : ""].join(" ").trim();
    const cells: Record<string, string> = {};
    for (const c of fieldColumns) if (!nameKeys.has(c.key)) cells[c.key] = text(row, c.key);
    return { key: row.userId ?? String(i), name: nameKeys.size > 0 ? name : null, cells };
  });
  return {
    columns: fieldColumns.filter((c) => !nameKeys.has(c.key)).map((c) => ({ key: c.key, label: c.label, type: c.type })),
    rows,
    total: result.total ?? rows.length,
  };
};

/**
 * Nothing to count: no group at all, or every figure empty — never drawn as zeros. A hidden figure is not empty. With
 * `zeroIsEmpty` a zero is empty too: for a count of problems, all zeros is the good news, not a chart.
 */
export const hasNoData = (result: ReportResult, { zeroIsEmpty = false }: { zeroIsEmpty?: boolean } = {}): boolean => {
  if (result.shape === "TABLE" || result.shape === "CHANGES") return result.rows.length === 0;
  const measures = measureColumns(result).map((m) => m.key);
  const rows = result.rows.length > 0 ? result.rows : result.totals ? [result.totals] : [];
  if (rows.length === 0) return true;
  return rows.every((row) =>
    measures.every((key) => {
      if (isSuppressed(row, key)) return false;
      const value = row.values?.[key];
      return value === null || value === undefined || (Array.isArray(value) && value.length === 0) || (zeroIsEmpty && value === 0);
    }),
  );
};
