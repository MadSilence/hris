import type { CompanyCalendarAbsence } from "@/models/calendar";
import { addDays, toISO } from "@/components/modules/calendar/lib/dateRange";
import { daysBetween } from "@/components/modules/calendar/lib/boardGeometry";
import { backAfter, halfOf, type LeaveSpan } from "@/components/modules/timeOff/lib/dayParts";

/**
 * What a leave pill and the leave card say about one absence — the pure half (N01, N02, N04, N05).
 *
 * The server decides what the reader may know (`COMPANY_CALENDAR.md` § 6): a policy that was not sent is "Away", a
 * length or a comment that was not sent is not said. Nothing here widens that.
 */

/**
 * The request's own dates and halves: the board's bar is cut to the loaded days, the card speaks of the whole request.
 * The halves belong to the request's own first and last day, so they come with its dates (TIME_OFF.md § "Half days" 9) — and
 * every range written from here names them ("11 Dec afternoon – 13 Dec", `useLeaveSpanText`).
 */
export const requestSpan = (a: CompanyCalendarAbsence): LeaveSpan & { start: string; end: string } => ({
  start: a.requestStartDate ?? a.startDate,
  end: a.requestEndDate ?? a.endDate,
  startPart: halfOf(a.startPart),
  endPart: halfOf(a.endPart),
});

/** The first working day after the leave — "back Mon 23 Nov". Holidays are not skipped: the board says "back", not "at work". */
export const backDay = (endISO: string, isNonWorkingDay: (d: Date) => boolean): string => {
  let day = addDays(new Date(`${endISO}T00:00:00`), 1);
  for (let i = 0; i < 7 && isNonWorkingDay(day); i += 1) day = addDays(day, 1);
  return toISO(day);
};

/** Two weeks or more: the pill says where it ends ("Parental leave · back Mon 4 Jan"), not how long it is. */
export const LONG_LEAVE_DAYS = 14;
export const isLongLeave = (a: CompanyCalendarAbsence): boolean => {
  const { start, end } = requestSpan(a);
  return daysBetween(new Date(`${start}T00:00:00`), new Date(`${end}T00:00:00`)) + 1 >= LONG_LEAVE_DAYS;
};

/** The pill's second part, by what the reader was sent and the scale. */
export type PillSuffix =
  | { kind: "back"; date: string }
  | { kind: "amount"; amount: number; unit: "DAYS" | "HOURS"; working?: boolean }
  | ({ kind: "dates" } & LeaveSpan)
  | { kind: "none" };

export const pillSuffix = (
  a: CompanyCalendarAbsence,
  scale: "month" | "week",
  isNonWorkingDay: (d: Date) => boolean,
): PillSuffix => {
  const span = requestSpan(a);
  if (isLongLeave(a)) return { kind: "back", date: backAfter(span, (endISO) => backDay(endISO, isNonWorkingDay)) };
  if (scale === "week") return { kind: "dates", ...span };
  if (a.amount !== undefined && a.amount !== null) return { kind: "amount", amount: a.amount, unit: a.unit ?? "DAYS", ...(a.countingMode === "WORKING_DAYS" ? { working: true } : {}) };
  return { kind: "none" };
};

/**
 * Somebody else away while a request waits (N05's amber line): who, and the days they overlap it — with the half of an
 * edge where that edge is their own leave's ("Anna is away too · 11 Dec, morning").
 */
export type AlsoAway = LeaveSpan & { first: string; others: number; start: string; end: string };

/**
 * The people on the board who are away during `absence`, the reader's own row left out. Only what the board has
 * loaded is known here, and it is the reader's own view of the company — the line never names someone the reader
 * could not already see.
 */
export const alsoAway = (
  absence: CompanyCalendarAbsence,
  everyone: readonly CompanyCalendarAbsence[],
  nameOf: (userId: string) => string | undefined,
): AlsoAway | null => {
  const { start, end } = requestSpan(absence);
  const overlaps = new Map<string, LeaveSpan>();
  for (const other of everyone) {
    if (other.userId === absence.userId) continue;
    const span = requestSpan(other);
    if (span.end < start || span.start > end) continue;
    // Cut to the request's days; an edge keeps its half only while it is the other leave's own edge.
    const cut: LeaveSpan = {
      start: span.start > start ? span.start : start,
      end: span.end < end ? span.end : end,
    };
    cut.startPart = cut.start === span.start ? span.startPart : undefined;
    cut.endPart = cut.end === span.end ? span.endPart : undefined;
    const seen = overlaps.get(other.userId);
    if (!seen) {
      overlaps.set(other.userId, cut);
    } else {
      overlaps.set(other.userId, {
        ...(seen.start <= cut.start ? { start: seen.start, startPart: seen.startPart } : { start: cut.start, startPart: cut.startPart }),
        ...(seen.end >= cut.end ? { end: seen.end, endPart: seen.endPart } : { end: cut.end, endPart: cut.endPart }),
      });
    }
  }
  const named = [...overlaps.entries()]
    .map(([userId, span]) => ({ name: nameOf(userId), ...span }))
    .filter((o): o is LeaveSpan & { name: string } => Boolean(o.name))
    .sort((a, b) => a.start.localeCompare(b.start) || a.name.localeCompare(b.name));
  if (named.length === 0) return null;
  const { name, ...span } = named[0];
  return { first: name, others: named.length - 1, ...span };
};
