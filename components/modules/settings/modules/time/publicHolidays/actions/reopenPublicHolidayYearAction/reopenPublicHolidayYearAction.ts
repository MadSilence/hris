"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisPublicHolidayCalendarsService } from "@/api/modules/publicHolidays/calendars/services";
import type { PublicHolidayCalendarVersion } from "@/api/modules/publicHolidays/calendars/dto";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export type ReopenPublicHolidayYearActionInput = {
  calendarId: string;
  year: number;
  version: number | undefined;
};

/**
 * Opens a year that has ended for one correction: until its next save or the end of the company's day. Days already
 * worked were counted with that year, which is why it is closed otherwise.
 */
export async function reopenPublicHolidayYearAction(
  input: ReopenPublicHolidayYearActionInput
): Promise<ActionResult<PublicHolidayCalendarVersion>> {
  try {
    return {
      status: ActionStatus.SUCCESS,
      data: await hrisPublicHolidayCalendarsService.reopenYear(input.calendarId, input.year, input.version),
    };
  } catch (error) {
    return toActionError(error, "reopenPublicHolidayYearAction");
  }
}
