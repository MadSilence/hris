import { refused, type OperationError } from "../operation";

const DAY = 86_400_000;

/** The days from one date to another, both counted; below one when they run backwards. */
export const daysOf = (from: string, to: string): number => Math.round((Date.parse(to) - Date.parse(from)) / DAY) + 1;

export const plusDays = (iso: string, days: number): string => new Date(Date.parse(iso) + days * DAY).toISOString().slice(0, 10);

/** Why a window of dates cannot be read, or null when it can. The dates' own form is the schema's to check. */
export const windowProblem = (from: string, to: string, max: number, noun = "window"): OperationError | null => {
  const days = daysOf(from, to);
  if (!(days >= 1)) return refused(`The ${noun} needs a first day on or before its last day.`);
  return days > max ? refused(`The ${noun} is at most ${max} days; ask for a shorter one.`) : null;
};
