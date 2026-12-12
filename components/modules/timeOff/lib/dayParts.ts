import { TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";
import { TimeOffRequestUnit } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto/TimeOffRequestUnit";

/**
 * Half days. A request is one continuous absence: a one-day request is a full day, a morning or an afternoon; a
 * longer one may start in the afternoon and end in the morning, never the reverse. Stored as first / second half.
 */

export type DayParts = { startPart: TimeOffDayPart; endPart: TimeOffDayPart };

export const WHOLE_DAYS: DayParts = { startPart: TimeOffDayPart.FullDay, endPart: TimeOffDayPart.FullDay };

/** A policy offers halves when its smallest piece is a half day — or hours, which behave as half days for now. */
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
 * The halves kept when the picked days change. A change of shape (one day ↔ range) resets to whole days, so a
 * one-day "Morning" never silently becomes a range's "Morning only"; within one shape an invalid pair resets too.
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
 * Where a bar sits on a row of day columns, in half days (a morning is the left half of its cell). `from` inclusive,
 * `to` exclusive. An edge keeps its half only while it is the leave's own edge (`startIsEdge` / `endIsEdge`) — a bar
 * cut to the loaded days is whole at the cut.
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

/** A pill's left and width in pixels on a row of `dayW`-wide days: the half columns, less `inset` at each uncut end. */
export const pillBox = (
  cols: { from: number; to: number },
  dayW: number,
  inset: { left: number; right: number },
): { left: number; width: number } => ({
  left: (cols.from * dayW) / 2 + inset.left,
  width: ((cols.to - cols.from) * dayW) / 2 - inset.left - inset.right,
});

/** A morning or an afternoon off: the person is in that same day, so there is no day they are "back". */
export const isHalfDayLeave = (span: LeaveSpan): boolean => span.start === span.end && Boolean(halfOf(span.startPart));

/** The day a person is back: the same day when the leave ends on a morning, else the next working day. */
export const backAfter = (
  span: Pick<LeaveSpan, "end" | "endPart">,
  nextWorkingDay: (endISO: string) => string,
): string => (halfOf(span.endPart) === TimeOffDayPart.FirstHalf ? span.end : nextWorkingDay(span.end));
