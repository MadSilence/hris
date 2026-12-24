"use server";

import { hrisLeaveLawService } from "@/api/modules/timeOff/leaveLaw/services";
import { ActionStatus } from "@/components/models/ActionStatus";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export async function addLeaveLawPoliciesAction(input: { countryCode: string; keys: string[] }): Promise<ActionResult<void>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisLeaveLawService.add(input.countryCode, input.keys) };
  } catch (error) {
    return toActionError(error, "addLeaveLawPoliciesAction");
  }
}
