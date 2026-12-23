"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisTimeOffBusyTimesService } from "@/api/modules/timeOff/timeOffBusyTimes/services";
import type { SaveTimeOffBusyTimeRequest, TimeOffBusyTimeDTO } from "@/api/modules/timeOff/timeOffBusyTimes/dto";
import { toActionError } from "@/lib/errors/withActionError";

export const saveTimeOffBusyTimeAction = async (
  submission: SaveTimeOffBusyTimeActionInput,
): Promise<SaveTimeOffBusyTimeActionOutput> => {
  try {
    const { id, ...body } = submission;
    const data = id
      ? await hrisTimeOffBusyTimesService.update(id, body)
      : await hrisTimeOffBusyTimesService.create(body);

    return { status: ActionStatus.SUCCESS, data };
  } catch (error) {
    return toActionError(error, "saveTimeOffBusyTimeAction");
  }
};

export type SaveTimeOffBusyTimeActionInput = { id?: string } & SaveTimeOffBusyTimeRequest;

export type SaveTimeOffBusyTimeActionOutput = {
  status: ActionStatus;
  data?: TimeOffBusyTimeDTO;
  errorMessage?: string;
};
