"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisTimeOffPoliciesService } from "@/api/modules/timeOff/timeOffPolicies/services";
import type { CreateResponse } from "@/api/models/misc";
import { toActionError } from "@/lib/errors/withActionError";

/** Copies a policy and everything hanging off it, as a draft. */
export const duplicateTimeOffPolicyAction = async (
  submission: DuplicateTimeOffPolicyActionInput
): Promise<DuplicateTimeOffPolicyActionOutput> => {
  try {
    const data = await hrisTimeOffPoliciesService.duplicate(
      submission.id,
      submission.name,
    );

    return { status: ActionStatus.SUCCESS, data };
  } catch (error) {
    return toActionError(error, "duplicateTimeOffPolicyAction");
  }
};

export type DuplicateTimeOffPolicyActionInput = { id: string; name: string };

export type DuplicateTimeOffPolicyActionOutput = {
  status: ActionStatus;
  data?: CreateResponse;
  errorMessage?: string;
};
