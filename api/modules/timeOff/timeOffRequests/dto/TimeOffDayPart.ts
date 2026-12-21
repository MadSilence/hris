/**
 * Which part of a day a request's edge takes. Stored as the first or second half; on screen
 * "Morning" / "Afternoon". A request is one continuous absence: a one-day request is one of the three,
 * a longer one starts with a whole day or an afternoon and ends with a whole day or a morning. `HOURS` is one day only,
 * on a policy counted in hours, with the hours beside it.
 */
export enum TimeOffDayPart {
  FullDay = "FULL_DAY",
  /** The morning. */
  FirstHalf = "FIRST_HALF",
  /** The afternoon. */
  SecondHalf = "SECOND_HALF",
  /** Whole hours of one day, from `fromHour` to `toHour`. */
  Hours = "HOURS",
}

/** A request's two edges — what the create, edit and duration calls carry beside the dates. */
export type TimeOffDayParts = { startPart?: TimeOffDayPart; endPart?: TimeOffDayPart; fromHour?: number; toHour?: number };

const DAY_PARTS = new Set<string>(Object.values(TimeOffDayPart));

/** A query parameter read as a day part; anything else is left out, which the server reads as a whole day. */
export const asTimeOffDayPart = (value: string | null | undefined): TimeOffDayPart | undefined =>
  value && DAY_PARTS.has(value) ? (value as TimeOffDayPart) : undefined;

/** An hour of the day sent as text; anything else is left out. */
export const asHourOfDay = (value: string | null | undefined): number | undefined =>
  value && /^\d{1,2}$/.test(value) && Number(value) <= 24 ? Number(value) : undefined;
