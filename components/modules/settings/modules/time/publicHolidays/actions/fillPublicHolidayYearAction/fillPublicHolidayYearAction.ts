"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisPublicHolidayCalendarsService } from "@/api/modules/publicHolidays/calendars/services";
import type { PublicHolidayYearFillResult } from "@/api/modules/publicHolidays/calendars/dto";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export type FillPublicHolidayYearActionInput = {
  calendarId: string;
  year: number;
  version: number | undefined;
};

/**
 * Pulls one year from the calendar's provider. Only an empty year is written; otherwise the backend reports
 * what would change and writes nothing, since leave approved against those dates was costed with them.
 */
export async function fillPublicHolidayYearAction(
  input: FillPublicHolidayYearActionInput
): Promise<ActionResult<PublicHolidayYearFillResult>> {
  try {
    return {
      status: ActionStatus.SUCCESS,
      data: await hrisPublicHolidayCalendarsService.fillYear(input.calendarId, input.year, input.version),
    };
  } catch (error) {
    return toActionError(error, "fillPublicHolidayYearAction");
  }
}
