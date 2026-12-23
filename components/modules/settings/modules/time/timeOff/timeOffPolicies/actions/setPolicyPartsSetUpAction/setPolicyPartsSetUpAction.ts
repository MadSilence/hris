"use server";

import { hrisTimeOffPoliciesService } from "@/api/modules/timeOff/timeOffPolicies/services";
import type { TimeOffPolicyPart } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export async function setPolicyPartsSetUpAction(input: SetPolicyPartsSetUpInput): Promise<ActionResult<void>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisTimeOffPoliciesService.setPartsSetUp(input.id, input.parts) };
  } catch (error) {
    return toActionError(error, "setPolicyPartsSetUpAction");
  }
}

export type SetPolicyPartsSetUpInput = { id: string; parts: TimeOffPolicyPart[] };
