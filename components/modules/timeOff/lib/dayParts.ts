import { TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";
import { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyUnit";
import { TimeOffRequestUnit } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto/TimeOffRequestUnit";

/**
 * Parts of a day. A request is one continuous absence: a one-day request is a full day, a half of it or some of its
 * hours; a longer one may start with a second half and end with a first half, never the reverse.
 */

export type DayParts = { startPart: TimeOffDayPart; endPart: TimeOffDayPart; fromHour?: number; toHour?: number };

export const WHOLE_DAYS: DayParts = { startPart: TimeOffDayPart.FullDay, endPart: TimeOffDayPart.FullDay };

/** A policy offers parts of a day when its smallest piece is smaller than a day. */
export const allowsHalfDays = (minRequestUnit: TimeOffRequestUnit | `${TimeOffRequestUnit}` | null | undefined): boolean =>
  minRequestUnit === TimeOffRequestUnit.HalfDay || minRequestUnit === TimeOffRequestUnit.Hours;

/** The parts of a day a policy takes: none, halves, or — counted in hours — any whole hours of one day. */
export type PartsOffer = "none" | "halves" | "hours";

export const partsOffer = (
  policy: { unit?: TimeOffPolicyUnit | `${TimeOffPolicyUnit}` | null; minRequestUnit?: TimeOffRequestUnit | `${TimeOffRequestUnit}` | null } | undefined,
): PartsOffer => {
  if (!allowsHalfDays(policy?.minRequestUnit)) return "none";
  return policy?.unit === TimeOffPolicyUnit.Hours && policy.minRequestUnit === TimeOffRequestUnit.Hours ? "hours" : "halves";
};

/** The hours "Part of the day" opens with. */
export const DEFAULT_HOURS = { fromHour: 9, toHour: 13 };

const isValidHours = (parts: DayParts): boolean =>
  parts.fromHour !== undefined && parts.toHour !== undefined && parts.fromHour >= 0 && parts.toHour <= 24 && parts.fromHour < parts.toHour;

/** What the window's toggles may offer, by the shape of the picked days. */
export const ONE_DAY_PARTS = [TimeOffDayPart.FullDay, TimeOffDayPart.FirstHalf, TimeOffDayPart.SecondHalf] as const;
export const FIRST_DAY_PARTS = [TimeOffDayPart.FullDay, TimeOffDayPart.SecondHalf] as const;
export const LAST_DAY_PARTS = [TimeOffDayPart.FullDay, TimeOffDayPart.FirstHalf] as const;

/** The pair the server's CHECK accepts (`chk_tor_day_parts`, TORQ00049). */
export const isValidDayParts = (oneDay: boolean, parts: DayParts): boolean =>
  oneDay
    ? parts.startPart === parts.endPart && (parts.startPart !== TimeOffDayPart.Hours || isValidHours(parts))
    : (FIRST_DAY_PARTS as readonly TimeOffDayPart[]).includes(parts.startPart) &&
      (LAST_DAY_PARTS as readonly TimeOffDayPart[]).includes(parts.endPart);

/**
 * The halves kept when the picked days change. A change of shape (one day ↔ range) resets to whole days, so a
 * one-day "Morning" never silently becomes a range's "Morning only"; within one shape an invalid pair resets too.
 */
export const keepDayParts = (wasOneDay: boolean, isOneDay: boolean, parts: DayParts): DayParts =>
  wasOneDay !== isOneDay || !isValidDayParts(isOneDay, parts) ? WHOLE_DAYS : parts;

/** The parts a request sends: whole days unless the policy offers them and the pair is one the server takes. */
export const sentDayParts = (offer: PartsOffer, oneDay: boolean, parts: DayParts): DayParts =>
  offer === "none" || !isValidDayParts(oneDay, parts) || (parts.startPart === TimeOffDayPart.Hours && offer !== "hours")
    ? WHOLE_DAYS
    : parts;

/** A half, or nothing for a whole day — the read side's fields are absent for a whole day. */
export const halfOf = (part: TimeOffDayPart | `${TimeOffDayPart}` | null | undefined): TimeOffDayPart | undefined =>
  part === TimeOffDayPart.FirstHalf || part === TimeOffDayPart.SecondHalf ? (part as TimeOffDayPart) : undefined;

/** A span of leave as the screens read it: the dates and, where there is one, the half of each edge. */
export type LeaveSpan = {
  start: string;
  end: string;
  startPart?: TimeOffDayPart | `${TimeOffDayPart}` | null;
  endPart?: TimeOffDayPart | `${TimeOffDayPart}` | null;
  fromHour?: number | null;
  toHour?: number | null;
};

export const hasHalf = (span: LeaveSpan): boolean => Boolean(halfOf(span.startPart) || halfOf(span.endPart));

/** The hours of a one-day leave taken by the hour, or nothing. */
export const hoursOf = (
  span: Pick<LeaveSpan, "startPart" | "fromHour" | "toHour">,
): { fromHour: number; toHour: number } | undefined =>
  span.startPart === TimeOffDayPart.Hours && span.fromHour != null && span.toHour != null
    ? { fromHour: span.fromHour, toHour: span.toHour }
    : undefined;

/** Whether some day of the leave is not taken whole. */
export const hasPart = (span: LeaveSpan): boolean => hasHalf(span) || Boolean(hoursOf(span));

/** The half of its day a part is drawn on: some hours take the half they start in. */
export const drawnHalf = (
  part: LeaveSpan["startPart"],
  span: Pick<LeaveSpan, "startPart" | "fromHour" | "toHour">,
): TimeOffDayPart | undefined => {
  const hours = hoursOf(span);
  if (hours) return hours.fromHour < 12 ? TimeOffDayPart.FirstHalf : TimeOffDayPart.SecondHalf;
  return halfOf(part);
};

/**
 * Where a bar sits on a row of day columns, in half days (a morning is the left half of its cell). `from` inclusive,
 * `to` exclusive. An edge keeps its half only while it is the leave's own edge (`startIsEdge` / `endIsEdge`) — a bar
 * cut to the loaded days is whole at the cut.
 */
export const halfColumns = (
  startCol: number,
  endCol: number,
  span: Pick<LeaveSpan, "startPart" | "endPart" | "fromHour" | "toHour">,
  edges: { startIsEdge: boolean; endIsEdge: boolean },
): { from: number; to: number } => ({
  from: startCol * 2 + (edges.startIsEdge && drawnHalf(span.startPart, span) === TimeOffDayPart.SecondHalf ? 1 : 0),
  to: endCol * 2 + 2 - (edges.endIsEdge && drawnHalf(span.endPart, span) === TimeOffDayPart.FirstHalf ? 1 : 0),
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

/** A part of one day off: the person is in that same day, so there is no day they are "back". */
export const isPartDayLeave = (span: LeaveSpan): boolean => span.start === span.end && hasPart(span);

/** The day a person is back: the same day when the leave ends on a first half or takes some hours, else the next working day. */
export const backAfter = (
  span: Pick<LeaveSpan, "end" | "endPart">,
  nextWorkingDay: (endISO: string) => string,
): string =>
  span.endPart === TimeOffDayPart.FirstHalf || span.endPart === TimeOffDayPart.Hours ? span.end : nextWorkingDay(span.end);
