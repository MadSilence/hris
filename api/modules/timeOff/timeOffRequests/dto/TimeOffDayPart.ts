/**
 * Which part of a day a request's edge takes (TIME_OFF.md § "Half days" 3). Stored as the first or second half; on screen
 * "Morning" / "Afternoon" (the owner's H3). A request is one continuous absence: a one-day request is one of the three,
 * a longer one starts with a whole day or an afternoon and ends with a whole day or a morning (H2).
 */
export enum TimeOffDayPart {
  FullDay = "FULL_DAY",
  /** The morning. */
  FirstHalf = "FIRST_HALF",
  /** The afternoon. */
  SecondHalf = "SECOND_HALF",
}

/** A request's two edges — what the create, edit and duration calls carry beside the dates. */
export type TimeOffDayParts = { startPart?: TimeOffDayPart; endPart?: TimeOffDayPart };

const DAY_PARTS = new Set<string>(Object.values(TimeOffDayPart));

/** A query parameter read as a day part; anything else is left out, which the server reads as a whole day. */
export const asTimeOffDayPart = (value: string | null | undefined): TimeOffDayPart | undefined =>
  value && DAY_PARTS.has(value) ? (value as TimeOffDayPart) : undefined;
