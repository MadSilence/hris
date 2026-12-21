"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisPublicHolidayCalendarsService } from "@/api/modules/publicHolidays/calendars/services";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export type DeletePublicHolidayCalendarActionInput = {
  id: string;
  version: number | undefined;
};

export async function deletePublicHolidayCalendarAction(
  input: DeletePublicHolidayCalendarActionInput
): Promise<ActionResult<void>> {
  try {
    await hrisPublicHolidayCalendarsService.delete(input.id, input.version);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "deletePublicHolidayCalendarAction");
  }
}
