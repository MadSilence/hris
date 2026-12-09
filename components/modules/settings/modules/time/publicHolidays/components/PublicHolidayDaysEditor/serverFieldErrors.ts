import type { DraftHoliday, DraftHolidayErrors } from "./PublicHolidayDaysEditor";

/**
 * Turns the backend's `holidays[<index>]` map into row errors. The payload is built from the drafts in
 * order, so the reported index is the refused row's position.
 */
export function mapServerFieldErrors(
  fieldErrors: Record<string, string> | undefined,
  holidays: DraftHoliday[],
): DraftHolidayErrors {
  if (!fieldErrors) return {};

  const rowErrors: DraftHolidayErrors = {};

  for (const [key, message] of Object.entries(fieldErrors)) {
    const match = /^holidays\[(\d+)]$/.exec(key);
    if (!match) continue;

    const holiday = holidays[Number(match[1])];
    if (holiday) rowErrors[holiday.localId] = { holidayDate: message };
  }

  return rowErrors;
}
