import type { DraftHoliday } from "./PublicHolidayDaysEditor";

/** Inclusive length of a span in days; a missing or backwards end is a single day. */
export function holidaySpanDays(start: string, end: string): number {
  const from = Date.parse(`${start}T00:00:00`);
  const to = Date.parse(`${end}T00:00:00`);
  if (Number.isNaN(from) || Number.isNaN(to) || to < from) return 1;
  return Math.floor((to - from) / 86_400_000) + 1;
}

/** Days off, not rows: providers hand multi-day holidays over as one span. */
export function totalDraftDays(holidays: DraftHoliday[]): number {
  return holidays.reduce(
    (total, holiday) =>
      total + (holiday.holidayDate ? holidaySpanDays(holiday.holidayDate, holiday.endDate || holiday.holidayDate) : 0),
    0,
  );
}
