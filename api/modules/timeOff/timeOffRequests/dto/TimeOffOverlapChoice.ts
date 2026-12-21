/** What a new request does with days that are already time off of another type. */
export enum TimeOffOverlapChoice {
  /** The new leave replaces it; the other gets the days back once the new one is approved. */
  TakeOver = "TAKE_OVER",
  /** Those days stay as they are, and the request covers the rest. */
  Keep = "KEEP",
}

const CHOICES = new Set<string>(Object.values(TimeOffOverlapChoice));

/** A query parameter read as a choice; anything else is left out, and the server then looks for no booked days. */
export const asTimeOffOverlapChoice = (value: string | null | undefined): TimeOffOverlapChoice | undefined =>
  value && CHOICES.has(value) ? (value as TimeOffOverlapChoice) : undefined;
