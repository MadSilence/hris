"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisPublicHolidayCalendarsService } from "@/api/modules/publicHolidays/calendars/services";
import type { CreateResponse } from "@/api/models/misc";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export type DuplicatePublicHolidayCalendarActionInput = {
  id: string;
  name?: string;
};

export async function duplicatePublicHolidayCalendarAction(
  input: DuplicatePublicHolidayCalendarActionInput
): Promise<ActionResult<CreateResponse>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisPublicHolidayCalendarsService.duplicate(input.id, input.name) };
  } catch (error) {
    return toActionError(error, "duplicatePublicHolidayCalendarAction");
  }
}
