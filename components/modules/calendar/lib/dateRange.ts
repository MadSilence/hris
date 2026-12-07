import { dateToISO } from "@/lib/date";

export { pad, dateToISO as toISO } from "@/lib/date";

export const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

export const addMonths = (d: Date, n: number) => {
  const x = new Date(d);
  x.setMonth(x.getMonth() + n);
  return x;
};

export const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
export const endOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth() + 1, 0);

/**
 * The first day of the week `d` is in. `weekStartsOn` is the company's (`useWeekStartsOn` from `lib/date`, as
 * `Date.getDay()` counts); Monday when not given.
 */
export const startOfWeek = (d: Date, weekStartsOn: number = 1) => {
  const x = new Date(d);
  x.setDate(x.getDate() - ((x.getDay() - weekStartsOn + 7) % 7));
  return x;
};
export const endOfWeek = (d: Date, weekStartsOn: number = 1) => addDays(startOfWeek(d, weekStartsOn), 6);

export const eachDay = (from: Date, to: Date): Date[] => {
  const out: Date[] = [];
  let cursor = new Date(from);
  while (cursor <= to) {
    out.push(new Date(cursor));
    cursor = addDays(cursor, 1);
  }
  return out;
};

/**
 * The company's working week, shared by both calendars and matching the backend's day counting — never a hardcoded
 * Saturday/Sunday.
 */
const DAY_NAMES = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

export const DEFAULT_WORKING_DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"];

/**
 * Builds the "is this a day off" test from a working-day list. An empty or missing list falls back to Monday–Friday:
 * the provider can be mid-flight, and a board shaded end to end would read as a bug.
 */
export const nonWorkingDayTest = (workingDays?: string[]) => {
  const working = new Set(workingDays?.length ? workingDays : DEFAULT_WORKING_DAYS);
  return (d: Date) => !working.has(DAY_NAMES[d.getDay()]);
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
