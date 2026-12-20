"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisTimeOffPoliciesService } from "@/api/modules/timeOff/timeOffPolicies/services";
import type { TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto";
import type { UpdateResponse } from "@/api/models/misc";
import { toActionError } from "@/lib/errors/withActionError";

export const activateTimeOffPolicyAction = async (
  submission: ActivateTimeOffPolicyActionInput
): Promise<ActivateTimeOffPolicyActionOutput> => {
  try {
    const data = await hrisTimeOffPoliciesService.activate(submission.id, submission.resume);

    return {
      status: ActionStatus.SUCCESS,
      data,
    };
  } catch (error) {
    return toActionError(error, "activateTimeOffPolicyAction");
  }
};

export type ActivateTimeOffPolicyActionInput = {
  id: string;
  /** For a policy back from the archive: what its people get for the period running today. */
  resume?: TimeOffGrantChoice;
};

export type ActivateTimeOffPolicyActionOutput = {
  status: ActionStatus;
  data?: UpdateResponse;
  errorMessage?: string;
};
