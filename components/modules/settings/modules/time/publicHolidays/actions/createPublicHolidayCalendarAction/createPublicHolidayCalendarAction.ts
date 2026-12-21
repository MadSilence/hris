"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisPublicHolidayCalendarsService } from "@/api/modules/publicHolidays/calendars/services";
import type { CreatePublicHolidayCalendarRequest } from "@/api/modules/publicHolidays/calendars/dto";
import type { CreateResponse } from "@/api/models/misc";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export type CreatePublicHolidayCalendarActionInput = CreatePublicHolidayCalendarRequest;

export async function createPublicHolidayCalendarAction(
  input: CreatePublicHolidayCalendarActionInput
): Promise<ActionResult<CreateResponse>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisPublicHolidayCalendarsService.create(input) };
  } catch (error) {
    return toActionError(error, "createPublicHolidayCalendarAction");
  }
}
