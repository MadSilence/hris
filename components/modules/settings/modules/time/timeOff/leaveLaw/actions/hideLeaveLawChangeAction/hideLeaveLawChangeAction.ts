"use server";

import { hrisLeaveLawService } from "@/api/modules/timeOff/leaveLaw/services";
import { ActionStatus } from "@/components/models/ActionStatus";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export async function hideLeaveLawChangeAction(input: { countryCode: string; lawFrom: string }): Promise<ActionResult<void>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisLeaveLawService.hide(input.countryCode, input.lawFrom) };
  } catch (error) {
    return toActionError(error, "hideLeaveLawChangeAction");
  }
}
