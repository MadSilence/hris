import { TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";
import { TimeOffRequestUnit } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto/TimeOffRequestUnit";

/**
 * Half days on screen — the pure half (TIME_OFF.md § "Half days" 3, 6, 9). A request is one continuous absence (the owner's
 * H2): a one-day request is a full day, a morning or an afternoon; a longer one may start in the afternoon and end in
 * the morning, never start with a morning or end with an afternoon. Stored as first / second half, said "Morning" /
 * "Afternoon" (H3).
 */

export type DayParts = { startPart: TimeOffDayPart; endPart: TimeOffDayPart };

export const WHOLE_DAYS: DayParts = { startPart: TimeOffDayPart.FullDay, endPart: TimeOffDayPart.FullDay };

/** A policy offers halves when its smallest piece is a half day — or hours, which behave as half days for now (H4). */
export const allowsHalfDays = (minRequestUnit: TimeOffRequestUnit | `${TimeOffRequestUnit}` | null | undefined): boolean =>
  minRequestUnit === TimeOffRequestUnit.HalfDay || minRequestUnit === TimeOffRequestUnit.Hours;

/** What the window's toggles may offer, by the shape of the picked days. */
export const ONE_DAY_PARTS = [TimeOffDayPart.FullDay, TimeOffDayPart.FirstHalf, TimeOffDayPart.SecondHalf] as const;
export const FIRST_DAY_PARTS = [TimeOffDayPart.FullDay, TimeOffDayPart.SecondHalf] as const;
export const LAST_DAY_PARTS = [TimeOffDayPart.FullDay, TimeOffDayPart.FirstHalf] as const;

/** The pair the server's CHECK accepts (`chk_tor_day_parts`, TORQ00049). */
export const isValidDayParts = (oneDay: boolean, parts: DayParts): boolean =>
  oneDay
    ? parts.startPart === parts.endPart
    : (FIRST_DAY_PARTS as readonly TimeOffDayPart[]).includes(parts.startPart) &&
      (LAST_DAY_PARTS as readonly TimeOffDayPart[]).includes(parts.endPart);

/**
 * The halves kept when the picked days change. A change of shape — one day becoming a range or back — starts again
 * from whole days: a one-day "Morning" must not become a range's "Morning only" on a different last day without the
 * person choosing it. Within one shape a valid pair stays; an invalid one goes back to whole days.
 */
export const keepDayParts = (wasOneDay: boolean, isOneDay: boolean, parts: DayParts): DayParts =>
  wasOneDay !== isOneDay || !isValidDayParts(isOneDay, parts) ? WHOLE_DAYS : parts;

/** The halves a request sends: whole days unless the policy offers halves and the pair is one the server takes. */
export const sentDayParts = (allowed: boolean, oneDay: boolean, parts: DayParts): DayParts =>
  allowed && isValidDayParts(oneDay, parts) ? parts : WHOLE_DAYS;

/** A half, or nothing for a whole day — the read side's fields are absent for a whole day. */
export const halfOf = (part: TimeOffDayPart | `${TimeOffDayPart}` | null | undefined): TimeOffDayPart | undefined =>
  part === TimeOffDayPart.FirstHalf || part === TimeOffDayPart.SecondHalf ? (part as TimeOffDayPart) : undefined;

/** A span of leave as the screens read it: the dates and, where there is one, the half of each edge. */
export type LeaveSpan = {
  start: string;
  end: string;
  startPart?: TimeOffDayPart | `${TimeOffDayPart}` | null;
  endPart?: TimeOffDayPart | `${TimeOffDayPart}` | null;
};

export const hasHalf = (span: LeaveSpan): boolean => Boolean(halfOf(span.startPart) || halfOf(span.endPart));

/**
 * Where a bar sits on a row of day columns, in half days (TIME_OFF.md § "Half days" 9): time runs left to right, so a morning
 * is the left half of its cell and an afternoon the right half. `from` is inclusive, `to` exclusive. An edge keeps its
 * half only while it is the leave's own edge (`startIsEdge` / `endIsEdge`) — a bar cut to the loaded days, or carried
 * on from the row before, is whole at the cut.
 */
export const halfColumns = (
  startCol: number,
  endCol: number,
  span: Pick<LeaveSpan, "startPart" | "endPart">,
  edges: { startIsEdge: boolean; endIsEdge: boolean },
): { from: number; to: number } => ({
  from: startCol * 2 + (edges.startIsEdge && halfOf(span.startPart) === TimeOffDayPart.SecondHalf ? 1 : 0),
  to: endCol * 2 + 2 - (edges.endIsEdge && halfOf(span.endPart) === TimeOffDayPart.FirstHalf ? 1 : 0),
});

/**
 * A pill's left and width in pixels on a row of `dayW`-wide days: the half columns, less `inset` at each end that is
 * not cut. Used by the board, whose days have a width in pixels.
 */
export const pillBox = (
  cols: { from: number; to: number },
  dayW: number,
  inset: { left: number; right: number },
): { left: number; width: number } => ({
  left: (cols.from * dayW) / 2 + inset.left,
  width: ((cols.to - cols.from) * dayW) / 2 - inset.left - inset.right,
});

/** The day a person is back: the same day when the leave ends on a morning, else the next working day. */
export const backAfter = (
  span: Pick<LeaveSpan, "end" | "endPart">,
  nextWorkingDay: (endISO: string) => string,
): string => (halfOf(span.endPart) === TimeOffDayPart.FirstHalf ? span.end : nextWorkingDay(span.end));
