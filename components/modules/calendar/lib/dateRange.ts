import { dateToISO } from "@/lib/date";

export { DEFAULT_WORKING_DAYS, nonWorkingDayTest, pad, dateToISO as toISO } from "@/lib/date";

export const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

/**
 * The first day of the week `d` is in. `weekStartsOn` is the company's (`useWeekStartsOn` from `lib/date`, as
 * `Date.getDay()` counts); Monday when not given.
 */
export const startOfWeek = (d: Date, weekStartsOn: number = 1) => {
  const x = new Date(d);
  x.setDate(x.getDate() - ((x.getDay() - weekStartsOn + 7) % 7));
  return x;
};

/** Weekday keys in `Date.getDay()` order; the labels are the `calendar` catalogue's `weekdays.*`. */
export const WEEKDAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;
/** Month keys in `Date.getMonth()` order; the labels are the `calendar` catalogue's `months.*`. */
export const MONTH_KEYS = [
  "jan", "feb", "mar", "apr", "may", "jun",
  "jul", "aug", "sep", "oct", "nov", "dec",
] as const;

/**
 * Every day an inclusive `[start, end]` span covers, as ISO strings — the one expander on the client (copies of this
 * walk drifted before). Dates are read in local time via `toISO`, never `toISOString()`, so the day never slips a
 * timezone.
 */
export const expandSpanToDays = (startISO: string, endISO?: string | null): string[] => {
  const end = endISO && endISO >= startISO ? endISO : startISO;
  const cursor = new Date(`${startISO}T00:00:00`);
  const last = new Date(`${end}T00:00:00`);
  if (Number.isNaN(cursor.getTime()) || Number.isNaN(last.getTime())) return [startISO];

  const out: string[] = [];
  while (cursor <= last) {
    out.push(dateToISO(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return out;
};
