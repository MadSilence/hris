import { dateToISO, isoToDate } from "@/lib/date";

/** `yyyy-MM-dd` moved by a number of days, through local dates (no UTC shift across a DST change). */
const addDays = (iso: string, days: number) => {
  const d = isoToDate(iso);
  d.setDate(d.getDate() + days);
  return dateToISO(d);
};

/** The same day of the month a number of months away, kept inside that month (31 Jan → 28 Feb). */
const addMonths = (iso: string, months: number) => {
  const d = isoToDate(iso);
  const lastDay = new Date(d.getFullYear(), d.getMonth() + months + 1, 0).getDate();
  return dateToISO(new Date(d.getFullYear(), d.getMonth() + months, Math.min(d.getDate(), lastDay)));
};

/** Where a key takes the focus from a day on a month grid; null for a key that does not move it. */
export const dayMovedByKey = (key: string, iso: string, weekStartsOn: number): string | null => {
  const column = (isoToDate(iso).getDay() - weekStartsOn + 7) % 7;
  switch (key) {
    case "ArrowLeft": return addDays(iso, -1);
    case "ArrowRight": return addDays(iso, 1);
    case "ArrowUp": return addDays(iso, -7);
    case "ArrowDown": return addDays(iso, 7);
    case "Home": return addDays(iso, -column);
    case "End": return addDays(iso, 6 - column);
    case "PageUp": return addMonths(iso, -1);
    case "PageDown": return addMonths(iso, 1);
    default: return null;
  }
};
