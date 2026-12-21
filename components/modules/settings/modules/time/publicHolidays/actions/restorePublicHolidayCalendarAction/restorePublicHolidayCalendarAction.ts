"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisPublicHolidayCalendarsService } from "@/api/modules/publicHolidays/calendars/services";
import type { PublicHolidayCalendarVersion } from "@/api/modules/publicHolidays/calendars/dto";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export type RestorePublicHolidayCalendarActionInput = {
  id: string;
  /** The calendar's version this screen holds; a missing one is refused. */
  version: number | undefined;
};

export async function restorePublicHolidayCalendarAction(
  input: RestorePublicHolidayCalendarActionInput
): Promise<ActionResult<PublicHolidayCalendarVersion>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisPublicHolidayCalendarsService.restore(input.id, input.version) };
  } catch (error) {
    return toActionError(error, "restorePublicHolidayCalendarAction");
  }
}
