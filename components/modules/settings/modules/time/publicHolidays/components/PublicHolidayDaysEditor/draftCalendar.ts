import type { useTranslations } from "next-intl";
import type { DateFormatter } from "@/lib/date";
import type { ReplaceYearHolidayItem } from "@/api/modules/publicHolidays/holidays/dto";
import type { DraftHoliday, DraftHolidayErrors } from "./PublicHolidayDaysEditor";
import { findDraftOverlaps } from "./holidayOverlap";

export type DraftCalendarErrors = {
  nameError: string;
  /** Above the day list: a calendar needs at least one day. */
  generalError: string;
  holidayErrors: DraftHolidayErrors;
};

/** What stops a calendar's name and one year of days from being saved, worded for the fields. */
export function validateDraftCalendar(
  name: string,
  holidays: DraftHoliday[],
  t: ReturnType<typeof useTranslations<"timeOff">>,
  format: DateFormatter,
): DraftCalendarErrors & { valid: boolean } {
  const nameError = name.trim() ? "" : t("publicHolidays.days.nameRequired");
  const generalError = holidays.length === 0 ? t("publicHolidays.newCalendar.atLeastOne") : "";
  const holidayErrors: DraftHolidayErrors = {};
  // Unlike a date-by-date check, this also catches a span swallowing a day that starts elsewhere.
  const overlaps = findDraftOverlaps(holidays, t, format);

  for (const h of holidays) {
    const rowErr: { name?: string; holidayDate?: string; endDate?: string } = {};
    if (!h.name.trim()) rowErr.name = t("publicHolidays.days.nameRequired");
    if (!h.holidayDate) rowErr.holidayDate = t("publicHolidays.days.dateRequired");
    else if (overlaps[h.localId]) rowErr.holidayDate = overlaps[h.localId];
    if (h.endDate && h.holidayDate && h.endDate < h.holidayDate) rowErr.endDate = t("publicHolidays.days.endBeforeStart");
    if (rowErr.name || rowErr.holidayDate || rowErr.endDate) holidayErrors[h.localId] = rowErr;
  }

  const valid = !nameError && !generalError && Object.keys(holidayErrors).length === 0;
  return { valid, nameError, generalError, holidayErrors };
}

/** The year's payload, in the drafts' order: the backend's `holidays[<index>]` errors point back by position. */
export const toReplaceYearItems = (holidays: DraftHoliday[]): ReplaceYearHolidayItem[] =>
  holidays.map((h) => ({
    id: h.id ?? null,
    name: h.name.trim(),
    holidayDate: h.holidayDate,
    // A blank end is the same day.
    endDate: h.endDate || h.holidayDate,
    dayPart: h.dayPart,
    sourceEventId: h.sourceEventId ?? null,
  }));
