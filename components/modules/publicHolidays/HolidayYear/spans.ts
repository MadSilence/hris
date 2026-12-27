import { dateToISO, formatShortRange, isoToDate, type DateStyle } from "@/lib/date";

/** A stretch without an end nobody could have entered; it only stops a broken date from looping. */
const MAX_DAYS = 400;

/** Every date from `from` to `to`, both included. */
export const datesOf = (from: string, to: string): string[] => {
  const day = isoToDate(from);
  if (Number.isNaN(day.getTime())) return [];
  const out: string[] = [];
  for (let iso = from; iso <= to && out.length < MAX_DAYS; ) {
    out.push(iso);
    day.setDate(day.getDate() + 1);
    iso = dateToISO(day);
  }
  return out.length > 0 ? out : [from];
};

/** "2–13 August", in the company's order. */
export const dayMonthRange = (from: string, to: string, options: { language: string; dateStyle: DateStyle }): string => {
  const start = isoToDate(from);
  const end = isoToDate(to);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "";
  return formatShortRange(start, end, { ...options, hideYear: true, longMonths: true });
};
