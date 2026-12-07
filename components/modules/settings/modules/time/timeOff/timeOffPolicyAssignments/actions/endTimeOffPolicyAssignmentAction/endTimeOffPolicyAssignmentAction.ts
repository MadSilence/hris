"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisTimeOffPolicyAssignmentsService } from "@/api/modules/timeOff/timeOffPolicyAssignments/services";
import type { EndTimeOffPolicyAssignmentRequest } from "@/api/modules/timeOff/timeOffPolicyAssignments/dto";
import type { UpdateResponse } from "@/api/models/misc";
import { toActionError } from "@/lib/errors/withActionError";

export const endTimeOffPolicyAssignmentAction = async (
  submission: EndTimeOffPolicyAssignmentActionInput
): Promise<EndTimeOffPolicyAssignmentActionOutput> => {
  try {
    // policyId is only for the hook's cache invalidation; the backend DTO does not declare it.
    const { assignmentId, policyId: _policyId, ...body } = submission;
    const data = await hrisTimeOffPolicyAssignmentsService.end(
      assignmentId,
      body
    );

    return {
      status: ActionStatus.SUCCESS,
      data,
    };
  } catch (error) {
    return toActionError(error, "endTimeOffPolicyAssignmentAction");
  }
};

export type EndTimeOffPolicyAssignmentActionInput = {
  assignmentId: string;
  policyId: string;
} & EndTimeOffPolicyAssignmentRequest;

export type EndTimeOffPolicyAssignmentActionOutput = {
  status: ActionStatus;
  data?: UpdateResponse;
  errorMessage?: string;
};
