import { dateToISO, isoToDate } from "@/lib/date";
import type { PublicHoliday } from "./holiday";

const DAY = 24 * 60 * 60 * 1000;

/** The first and the last day people are off: a moved holiday keeps its length. */
export const daysOffOf = (
  holiday: Pick<PublicHoliday, "holidayDate" | "endDate" | "observedDate">,
): { from: string; to: string } => {
  const from = holiday.observedDate ?? holiday.holidayDate;
  const legal = isoToDate(holiday.holidayDate).getTime();
  // Rounded: a clock change inside the span makes one of its days an hour short.
  const more = holiday.endDate ? Math.round((isoToDate(holiday.endDate).getTime() - legal) / DAY) : 0;
  const end = isoToDate(from);
  end.setDate(end.getDate() + more);
  return { from, to: dateToISO(end) };
};
