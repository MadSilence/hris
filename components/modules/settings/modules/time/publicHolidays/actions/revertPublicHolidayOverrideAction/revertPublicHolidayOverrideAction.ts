"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisPublicHolidaysService } from "@/api/modules/publicHolidays/holidays/services";
import type { PublicHolidayOverrideRevertResultDTO } from "@/api/modules/publicHolidays/holidays/dto";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export type RevertPublicHolidayOverrideActionInput = {
  overrideId: string;
  /** The version of the calendar the day belongs to. */
  version: number | undefined;
};

/**
 * "Revert to Provider": takes the company's override of a provider day back. The day becomes the
 * provider's version again — a changed day as the provider has it, a removed day back, a kept day the
 * provider dropped gone — and the leave under it is re-priced in the same transaction.
 */
export async function revertPublicHolidayOverrideAction(
  input: RevertPublicHolidayOverrideActionInput
): Promise<ActionResult<PublicHolidayOverrideRevertResultDTO>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisPublicHolidaysService.revertOverride(input.overrideId, input.version) };
  } catch (error) {
    return toActionError(error, "revertPublicHolidayOverrideAction");
  }
}
