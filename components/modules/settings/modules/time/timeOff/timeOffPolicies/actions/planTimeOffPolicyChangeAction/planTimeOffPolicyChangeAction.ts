"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisTimeOffPoliciesService } from "@/api/modules/timeOff/timeOffPolicies/services";
import type { SaveTimeOffPolicyRequest } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { toActionError } from "@/lib/errors/withActionError";

export type PlanTimeOffPolicyChangeActionInput = { id: string; startsOn: string | null; change: SaveTimeOffPolicyRequest };

type ActionOutput = { status: ActionStatus; errorMessage?: string };

/** Saves an edited policy for a later day, or keeps it back until somebody saves it. */
export async function planTimeOffPolicyChangeAction(input: PlanTimeOffPolicyChangeActionInput): Promise<ActionOutput> {
  try {
    await hrisTimeOffPoliciesService.planChange(input.id, input.startsOn, input.change);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "planTimeOffPolicyChangeAction");
  }
}

export async function removeTimeOffPolicyPlannedChangeAction(input: { id: string }): Promise<ActionOutput> {
  try {
    await hrisTimeOffPoliciesService.removePlannedChange(input.id);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "removeTimeOffPolicyPlannedChangeAction");
  }
}
