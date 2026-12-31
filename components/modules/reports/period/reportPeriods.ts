import type { ReportDateRef, ReportRange, ReportRelativeDate } from "@/api/modules/reports/dto";
import { dateToISO, isoToDate } from "@/lib/date";

/** The periods a report is offered by name, each with the one range it stands for. */
export const NAMED_PERIODS = ["LAST_30_DAYS", "LAST_3_MONTHS", "LAST_12_MONTHS", "THIS_YEAR", "LAST_YEAR", "LAST_QUARTER"] as const;
export type NamedPeriod = (typeof NAMED_PERIODS)[number];

export type PeriodRefs = { from: ReportDateRef; to: ReportDateRef };

const today: ReportDateRef = { relative: "TODAY" };

const RANGES: Record<NamedPeriod, PeriodRefs> = {
  // Today itself is one of the days: "-P29D" up to today is thirty.
  LAST_30_DAYS: { from: { relative: "TODAY", offset: "-P29D" }, to: today },
  LAST_3_MONTHS: { from: { relative: "TODAY", offset: "-P3M" }, to: today },
  LAST_12_MONTHS: { from: { relative: "SAME_DATE_LAST_YEAR" }, to: today },
  THIS_YEAR: { from: { relative: "START_OF_THIS_YEAR" }, to: today },
  LAST_YEAR: { from: { relative: "START_OF_LAST_YEAR" }, to: { relative: "END_OF_LAST_YEAR" } },
  LAST_QUARTER: { from: { relative: "START_OF_LAST_QUARTER" }, to: { relative: "END_OF_LAST_QUARTER" } },
};

export const rangeOfPeriod = (period: NamedPeriod): PeriodRefs => ({ from: { ...RANGES[period].from }, to: { ...RANGES[period].to } });

/** Two references that say the same day in the same words. */
export const sameDateRef = (a: ReportDateRef | null | undefined, b: ReportDateRef | null | undefined): boolean =>
  (a?.date ?? null) === (b?.date ?? null) && (a?.relative ?? null) === (b?.relative ?? null) && (a?.offset || null) === (b?.offset || null);

/** The name of a range, or null when no name says exactly it: an offset or another anchor is another period. */
export const periodOfRange = (range: Pick<ReportRange, "from" | "to"> | null | undefined): NamedPeriod | null =>
  NAMED_PERIODS.find((p) => sameDateRef(range?.from, RANGES[p].from) && sameDateRef(range?.to ?? today, RANGES[p].to)) ?? null;

const addMonths = (date: Date, months: number): Date => {
  const first = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return new Date(first.getFullYear(), first.getMonth(), Math.min(date.getDate(), lastDay));
};

const anchor = (relative: ReportRelativeDate, base: Date): Date => {
  const year = base.getFullYear();
  const month = base.getMonth();
  const quarter = Math.floor(month / 3) * 3;
  switch (relative) {
    case "TODAY":
      return base;
    case "START_OF_THIS_MONTH":
      return new Date(year, month, 1);
    case "START_OF_THIS_QUARTER":
      return new Date(year, quarter, 1);
    case "START_OF_THIS_YEAR":
      return new Date(year, 0, 1);
    case "START_OF_LAST_MONTH":
      return new Date(year, month - 1, 1);
    case "START_OF_LAST_QUARTER":
      return new Date(year, quarter - 3, 1);
    case "START_OF_LAST_YEAR":
      return new Date(year - 1, 0, 1);
    case "END_OF_LAST_MONTH":
      return new Date(year, month, 0);
    case "END_OF_LAST_QUARTER":
      return new Date(year, quarter, 0);
    case "END_OF_LAST_YEAR":
      return new Date(year, 0, 0);
    case "SAME_DATE_LAST_MONTH":
      return addMonths(base, -1);
    case "SAME_DATE_LAST_QUARTER":
      return addMonths(base, -3);
    case "SAME_DATE_LAST_YEAR":
      return addMonths(base, -12);
  }
};

const OFFSET = /^([+-]?)P(?:([+-]?\d+)Y)?(?:([+-]?\d+)M)?(?:([+-]?\d+)W)?(?:([+-]?\d+)D)?$/i;

const moved = (date: Date, offset: string | null | undefined): Date => {
  const parts = offset ? OFFSET.exec(offset.trim()) : null;
  if (!parts) return date;
  const sign = parts[1] === "-" ? -1 : 1;
  const [years, months, weeks, days] = parts.slice(2).map((n) => sign * Number(n ?? 0));
  const shifted = addMonths(date, years * 12 + months);
  return new Date(shifted.getFullYear(), shifted.getMonth(), shifted.getDate() + weeks * 7 + days);
};

/** The day a reference falls on, as the engine resolves it. `base` is the company's today, `yyyy-MM-dd`. */
export const resolveDateRef = (ref: ReportDateRef | null | undefined, base: string): string => {
  const start = ref?.date ? isoToDate(ref.date) : anchor(ref?.relative ?? "TODAY", isoToDate(base));
  return dateToISO(moved(start, ref?.offset));
};
