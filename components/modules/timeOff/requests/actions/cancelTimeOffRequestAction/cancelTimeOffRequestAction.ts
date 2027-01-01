"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisTimeOffRequestsService } from "@/api/modules/timeOff/timeOffRequests/services";
import type { CancelTimeOffRequestRequest } from "@/api/modules/timeOff/timeOffRequests/dto";
import type { UpdateResponse } from "@/api/models/misc";
import { toActionError } from "@/lib/errors/withActionError";

export const cancelTimeOffRequestAction = async (
  submission: CancelTimeOffRequestActionInput
): Promise<CancelTimeOffRequestActionOutput> => {
  try {
    const { requestId, ...body } = submission;
    const data = await hrisTimeOffRequestsService.cancel(requestId, body);

    return {
      status: ActionStatus.SUCCESS,
      data,
    };
  } catch (error) {
    return toActionError(error, "cancelTimeOffRequestAction");
  }
};

export type CancelTimeOffRequestActionInput = {
  requestId: string;
} & CancelTimeOffRequestRequest;

export type CancelTimeOffRequestActionOutput = {
  status: ActionStatus;
  data?: UpdateResponse;
  errorMessage?: string;
};
