"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisPublicHolidayCalendarsService } from "@/api/modules/publicHolidays/calendars/services";
import type {
  UpdatePublicHolidayCalendarRequest,
  UpdatePublicHolidayCalendarResponse,
} from "@/api/modules/publicHolidays/calendars/dto";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export type UpdatePublicHolidayCalendarActionInput = {
  id: string;
  body: UpdatePublicHolidayCalendarRequest;
};

export async function updatePublicHolidayCalendarAction(
  input: UpdatePublicHolidayCalendarActionInput
): Promise<ActionResult<UpdatePublicHolidayCalendarResponse>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisPublicHolidayCalendarsService.update(input.id, input.body) };
  } catch (error) {
    return toActionError(error, "updatePublicHolidayCalendarAction");
  }
}
