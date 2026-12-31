import { formatShortRange, isoToDate, type DateStyle } from "@/lib/date";

/** "2–13 August", in the company's order. */
export const dayMonthRange = (from: string, to: string, options: { language: string; dateStyle: DateStyle }): string => {
  const start = isoToDate(from);
  const end = isoToDate(to);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "";
  return formatShortRange(start, end, { ...options, hideYear: true, longMonths: true });
};
