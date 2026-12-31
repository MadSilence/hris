import { isSuppressed, type ReportDefinition, type ReportResult, type ReportRow } from "@/api/modules/reports/dto";
import { addDays, daysBetween } from "@/lib/date";
import { currencies, dimensionColumns, mainCurrency, measureColumns, valueOf } from "../charts";

/** Whose share of the whole is said, by what the groups hold. */
export type LeaderSubject =
  | "people"
  | "missing"
  | "hires"
  | "leavers"
  | "reason"
  | "stayed"
  | "absence"
  | "unusedLeave"
  | "hours"
  | "overtime"
  | "cost"
  | "overdue"
  | "payroll";
export type PeakSubject = "absenceRate" | "absenceDays" | "movement" | "hires" | "raises" | "started";

/** What a report's numbers show, as a pattern's name and its parameters: the words are the catalogue's. */
export type ReportFinding =
  | { kind: "LEADER"; subject: LeaderSubject; group: string; share: number }
  | { kind: "HEADCOUNT"; up: boolean; change: number }
  | { kind: "HIRES"; up: boolean; count: number; change: number }
  | { kind: "RATE"; subject: "turnover" | "payGap"; up: boolean; now: number; before: number }
  | { kind: "PEAK"; subject: PeakSubject; month: string }
  | { kind: "PEAK_WEEK"; week: string; count: number };

type Run = { definition: ReportDefinition; result: ReportResult; key: string };

const LEADERS: Partial<Record<string, LeaderSubject>> = {
  headcount: "people",
  count: "people",
  hires: "hires",
  leavers: "leavers",
  absence_days: "absence",
  open_balance: "unusedLeave",
  hours: "hours",
  overtime_hours: "overtime",
  cost: "cost",
  overdue_tasks: "overdue",
  monthly_salary: "payroll",
};

const PEAKS: Partial<Record<string, PeakSubject>> = {
  absence_rate: "absenceRate",
  absence_days: "absenceDays",
  hires: "hires",
  people_raised: "raises",
  processes_started: "started",
};

const leaderSubject = (key: string, field: string): LeaderSubject | null => {
  if (field === "sys:missing_fields") return "missing";
  // The groups are team sizes there: the biggest says nothing on its own.
  if (field === "sys:direct_reports") return null;
  if (key === "leavers" && field === "sys:termination_reason") return "reason";
  if (key === "leavers" && field === "sys:hire_date") return "stayed";
  return LEADERS[key] ?? null;
};

const isYear = (from: string | undefined, to: string | undefined): boolean => {
  if (!from || !to) return false;
  const days = daysBetween(from, to);
  return days >= 360 && days <= 370;
};

/** Whether every field of the run was already kept on `since`: a stretch before that reads as nothing happening. */
const historyReaches = (result: ReportResult, since: string | undefined): boolean =>
  (result.coverage ?? []).every((c) => c.from !== null && since !== undefined && c.from <= since);

const numberIn = (row: ReportRow | undefined, key: string, from: "values" | "compare" = "values"): number | null => {
  const raw = row?.[from]?.[key];
  return typeof raw === "number" ? raw : null;
};

const numbersIn = (rows: ReportRow[], key: string, from: "values" | "compare" = "values"): number[] | null => {
  const out: number[] = [];
  for (const row of rows) {
    const n = numberIn(row, key, from);
    if (n === null) return null;
    out.push(n);
  }
  return out;
};

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/** The index of the one biggest value; null when there is none above zero, or two share the place. */
const onlyBiggest = (values: number[]): number | null => {
  const top = Math.max(...values);
  if (!(top > 0) || values.filter((v) => v === top).length !== 1) return null;
  return values.indexOf(top);
};

/** The biggest group and its share of the whole. */
const leaderShare = ({ definition, result, key }: Run): ReportFinding | null => {
  const dimensions = dimensionColumns(result);
  if (result.shape === "SERIES" || dimensions.length !== 1 || result.rows.length < 2) return null;
  if (!measureColumns(result)[0]?.additive) return null;
  const subject = leaderSubject(key, dimensions[0].key);
  if (!subject) return null;
  // A cut list still holds the leader only when it was cut from the biggest down.
  const sort = definition.sort?.[0];
  if (result.groupsNotShown && !(sort?.by === `measure:${key}` && sort.dir === "DESC")) return null;
  if (!historyReaches(result, result.shape === "FLOW" ? result.from : result.to ?? result.asOf)) return null;

  // Money in two currencies has no one whole to take a share of.
  if (currencies(result, key).length > 1) return null;
  const currency = mainCurrency(result, key);
  const total = valueOf(result.totals, key, currency).value;
  const values = result.rows.map((row) => valueOf(row, key, currency).value ?? 0);
  if (total === null || total <= 0 || values.some((v) => v < 0)) return null;
  const top = onlyBiggest(values);
  if (top === null || values[top] > total) return null;
  const cell = result.rows[top].dimensions?.[0];
  // People with the field empty are not a group with a name.
  if (cell?.value === null || cell?.value === undefined || cell.value === "" || !cell.label) return null;
  const share = Math.round((values[top] / total) * 100);
  return share > 0 && share < 100 ? { kind: "LEADER", subject, group: cell.label, share } : null;
};

const tenth = (n: number) => Math.round(n * 10) / 10;

const rateChange = (subject: "turnover" | "payGap", now: number | null, before: number | null): ReportFinding | null => {
  if (now === null || before === null || now <= 0 || before <= 0 || tenth(now) === tenth(before)) return null;
  return { kind: "RATE", subject, up: now > before, now: tenth(now), before: tenth(before) };
};

/** The figure against the same one a year earlier. */
const yearChange = ({ definition, result, key }: Run): ReportFinding | null => {
  const { rows, from, to, compareTo } = result;
  const dimensions = dimensionColumns(result).length;
  if (key === "pay_gap") {
    if (dimensions !== 0 || !isYear(compareTo, to ?? result.asOf)) return null;
    return rateChange("payGap", numberIn(rows[0], key), numberIn(rows[0], key, "compare"));
  }
  if (result.shape !== "SERIES" || dimensions !== 1 || rows.length < 2) return null;
  const last = rows[rows.length - 1];
  if (key === "turnover_rate") {
    // Each point counts the twelve months up to it, so the first one needs a year of history before the range.
    if (definition.time?.range?.window !== "YEAR" || !from || !isYear(from, to) || !historyReaches(result, addDays(from, -364))) return null;
    return rateChange("turnover", numberIn(last, key), numberIn(rows[0], key));
  }
  if (!isYear(compareTo, to)) return null;
  if (key === "headcount") {
    const now = numberIn(last, key);
    const before = numberIn(last, key, "compare");
    if (now === null || !before || !historyReaches(result, compareTo)) return null;
    const change = Math.round((Math.abs(now - before) / before) * 100);
    return change > 0 ? { kind: "HEADCOUNT", up: now > before, change } : null;
  }
  if (key === "hires" && from && to && compareTo) {
    if (!historyReaches(result, addDays(from, -daysBetween(compareTo, to)))) return null;
    const now = numbersIn(rows, key);
    const before = numbersIn(rows, key, "compare");
    if (!now || !before) return null;
    const change = sum(now) - sum(before);
    return sum(now) > 0 && change !== 0 ? { kind: "HIRES", up: change > 0, count: sum(now), change: Math.abs(change) } : null;
  }
  return null;
};

const monthNotOver = (month: string, to: string | undefined): boolean =>
  Boolean(to) && to!.slice(0, 7) === month.slice(0, 7) && addDays(to!, 1).slice(0, 7) === month.slice(0, 7);

/** The one month — or, for leave ahead, the one week — above all the others. */
const peak = ({ definition, result, key }: Run): ReportFinding | null => {
  const { rows } = result;
  if (result.shape !== "SERIES" || dimensionColumns(result).length !== 1 || rows.length < 3) return null;
  if (!historyReaches(result, result.from)) return null;
  // Nobody to count at all is a time before the company was here, not a quiet one.
  if ((definition.dataset ?? "PEOPLE") !== "PEOPLE" && rows.some((row) => row.people === 0)) return null;
  let values = numbersIn(rows, key);
  const second = measureColumns(result)[1]?.key;
  const movement = key === "hires" && second === "leavers";
  if (movement && values) {
    const left = numbersIn(rows, "leavers");
    values = left && values.map((v, i) => v + left[i]);
  }
  const top = values && onlyBiggest(values);
  if (values === null || top === null) return null;
  const at = rows[top].dimensions?.[0]?.value;
  if (typeof at !== "string") return null;
  const step = definition.time?.range?.step;
  if (step === "WEEK") return key === "people_away" ? { kind: "PEAK_WEEK", week: at, count: values[top] } : null;
  const subject = movement ? "movement" : PEAKS[key];
  if (step !== "MONTH" || !subject) return null;
  // A rate over a few days of a month swings too far to be called the peak.
  if (key === "absence_rate" && monthNotOver(at, result.to)) return null;
  return { kind: "PEAK", subject, month: at };
};

/**
 * What a ready report's numbers show, in one line: the leader's share, else the change against a year ago, else the
 * peak month; null when none of them can be said. One hidden figure is enough to say nothing: the leader could be the
 * hidden group, and a share beside the total would let it be worked out.
 */
export const findingOf = (
  definition: ReportDefinition | null | undefined,
  result: ReportResult | null | undefined,
): ReportFinding | null => {
  if (!definition || !result) return null;
  const measures = measureColumns(result);
  const key = measures[0]?.key;
  if (!key) return null;
  const rows = result.totals ? [...result.rows, result.totals] : result.rows;
  if (rows.some((row) => measures.some((m) => isSuppressed(row, m.key)))) return null;
  const run = { definition, result, key };
  return leaderShare(run) ?? yearChange(run) ?? peak(run);
};
