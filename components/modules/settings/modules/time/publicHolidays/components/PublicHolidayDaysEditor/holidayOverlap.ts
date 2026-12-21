import type { useTranslations } from "next-intl";
import { type DateFormatter, formatDisplayRange } from "@/lib/date";
import type { DraftHoliday } from "./PublicHolidayDaysEditor";

/**
 * Finds days covering the same date before the save — the year saves as one transaction, so a backend rejection
 * would discard every edit. Touching is not overlapping; the neighbouring year's collisions are left to the backend.
 */
export function findDraftOverlaps(
  holidays: DraftHoliday[],
  t: ReturnType<typeof useTranslations<"timeOff">>,
  format: DateFormatter,
): Record<string, string> {
  const errors: Record<string, string> = {};

  const spans = holidays
    .filter((h) => h.holidayDate)
    .map((h) => ({
      localId: h.localId,
      name: h.name.trim() || t("publicHolidays.days.anotherDay"),
      start: h.holidayDate,
      // An empty end means "same day" — comparing "" against a date would quietly always be true.
      end: h.endDate && h.endDate >= h.holidayDate ? h.endDate : h.holidayDate,
    }))
    .sort((a, b) => (a.start === b.start ? a.end.localeCompare(b.end) : a.start.localeCompare(b.start)));

  if (spans.length < 2) return errors;

  let holder = spans[0];

  for (const span of spans.slice(1)) {
    if (span.start <= holder.end) {
      errors[span.localId] = t("publicHolidays.days.overlaps", { name: holder.name, range: formatDisplayRange(holder.start, holder.end, { style: "medium" }, format) });
    }
    // Keep whichever span reaches furthest: a long one can collide with several that follow it.
    if (span.end > holder.end) holder = span;
  }

  return errors;
}
