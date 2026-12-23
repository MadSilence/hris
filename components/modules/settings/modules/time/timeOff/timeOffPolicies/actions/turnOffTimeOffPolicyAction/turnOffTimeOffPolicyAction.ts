"use server";

import type { UpdateResponse } from "@/api/models/misc";
import { hrisTimeOffPoliciesService } from "@/api/modules/timeOff/timeOffPolicies/services";
import { ActionStatus } from "@/components/models/ActionStatus";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export async function turnOffTimeOffPolicyAction(id: string): Promise<ActionResult<UpdateResponse>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisTimeOffPoliciesService.turnOff(id) };
  } catch (error) {
    return toActionError(error, "turnOffTimeOffPolicyAction");
  }
}
