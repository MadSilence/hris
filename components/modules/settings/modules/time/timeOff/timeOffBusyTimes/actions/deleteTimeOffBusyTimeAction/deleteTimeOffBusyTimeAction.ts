"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisTimeOffBusyTimesService } from "@/api/modules/timeOff/timeOffBusyTimes/services";
import { toActionError } from "@/lib/errors/withActionError";

export const deleteTimeOffBusyTimeAction = async (
  submission: DeleteTimeOffBusyTimeActionInput,
): Promise<DeleteTimeOffBusyTimeActionOutput> => {
  try {
    await hrisTimeOffBusyTimesService.delete(submission.id);

    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "deleteTimeOffBusyTimeAction");
  }
};

export type DeleteTimeOffBusyTimeActionInput = { id: string };

export type DeleteTimeOffBusyTimeActionOutput = {
  status: ActionStatus;
  errorMessage?: string;
};
