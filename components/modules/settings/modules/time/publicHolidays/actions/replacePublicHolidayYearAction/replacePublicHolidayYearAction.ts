"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";
import { hrisPublicHolidaysService } from "@/api/modules/publicHolidays/holidays/services";
import type { ReplaceYearHolidayItem } from "@/api/modules/publicHolidays/holidays/dto";
import type { PublicHoliday } from "@/models/publicHolidays/holiday";

export type ReplacePublicHolidayYearActionInput = {
  calendarId: string;
  year: number;
  holidays: ReplaceYearHolidayItem[];
  /** The calendar's version the editor holds; a missing one is refused. */
  version: number | undefined;
};

/**
 * Saves one calendar-year of days in a single request, so a failure never leaves the year half-written. A refused
 * row comes back in `fieldErrors` keyed `holidays[<index into the payload>]`.
 */
export async function replacePublicHolidayYearAction(
  input: ReplacePublicHolidayYearActionInput
): Promise<ActionResult<PublicHoliday[]>> {
  try {
    return {
      status: ActionStatus.SUCCESS,
      data: await hrisPublicHolidaysService.replaceYear(input.calendarId, input.year, {
        holidays: input.holidays,
        version: input.version,
      }),
    };
  } catch (error) {
    return toActionError(error, "replacePublicHolidayYearAction");
  }
}
