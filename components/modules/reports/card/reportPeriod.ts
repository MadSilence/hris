import type { ReportDateRef, ReportDefinition, ReportResult } from "@/api/modules/reports/dto";

/** The period a report covers, as words choose it: a rolling period says its length, a fixed one its dates. */
export type ReportPeriod =
  | { kind: "TODAY" }
  | { kind: "ON_DATE"; date: string }
  | { kind: "LAST_DAYS"; days: 30 }
  | { kind: "LAST_WEEKS"; weeks: 8 }
  | { kind: "LAST_MONTHS"; months: 3 | 12 }
  | { kind: "THIS_YEAR" }
  | { kind: "RANGE"; from: string; to: string };

const DAY = 86_400_000;

const endsToday = (to: ReportDateRef | null | undefined) => !to || to.relative === "TODAY";

const near = (days: number, target: number, slack: number) => Math.abs(days - target) <= slack;

/**
 * The period of a definition, read from its time — a relative date keeps meaning the same thing every day — and,
 * for a fixed one, from the dates the run resolved. `today` is the company's, `yyyy-MM-dd`.
 */
export const periodOf = (
  definition: ReportDefinition | null | undefined,
  result: ReportResult | null | undefined,
  today: string,
): ReportPeriod => {
  const time = definition?.time;
  const mode = time?.mode ?? "LIVE";
  if (mode === "LIVE") return { kind: "TODAY" };
  if (mode === "AS_OF") {
    const date = result?.asOf ?? time?.asOf?.date ?? null;
    if (!date || time?.asOf?.relative === "TODAY") return { kind: "TODAY" };
    return { kind: "ON_DATE", date };
  }
  const range = time?.range;
  const from = range?.from;
  const to = range?.to;
  if (endsToday(to)) {
    if (from?.relative === "SAME_DATE_LAST_YEAR") return { kind: "LAST_MONTHS", months: 12 };
    if (from?.relative === "START_OF_THIS_YEAR") return { kind: "THIS_YEAR" };
    if (from?.relative === "SAME_DATE_LAST_MONTH") return { kind: "LAST_DAYS", days: 30 };
    // Today itself is one of the days: "-P29D" up to today is thirty.
    if (from?.relative === "TODAY" && from.offset === "-P29D") return { kind: "LAST_DAYS", days: 30 };
    const start = from?.date ?? result?.from ?? null;
    if (start) {
      const days = Math.round((Date.parse(today) - Date.parse(start)) / DAY);
      if (near(days, 30, 1)) return { kind: "LAST_DAYS", days: 30 };
      if (near(days, 56, 1)) return { kind: "LAST_WEEKS", weeks: 8 };
      if (near(days, 91, 2)) return { kind: "LAST_MONTHS", months: 3 };
      if (near(days, 365, 1)) return { kind: "LAST_MONTHS", months: 12 };
      return { kind: "RANGE", from: start, to: today };
    }
    return { kind: "TODAY" };
  }
  const start = result?.from ?? from?.date ?? today;
  const end = result?.to ?? to?.date ?? today;
  return { kind: "RANGE", from: start, to: end };
};

/** The day a report's numbers are of, for its date tag; null for live numbers, counted again on every opening. */
export const asOfDate = (definition: ReportDefinition | null | undefined, result: ReportResult | null | undefined): string | null => {
  const time = definition?.time;
  if (time?.mode === "AS_OF" && time.asOf?.relative !== "TODAY") return result?.asOf ?? time.asOf?.date ?? null;
  if (time?.mode === "RANGE" && !endsToday(time.range?.to)) return result?.to ?? time.range?.to?.date ?? null;
  return null;
};
