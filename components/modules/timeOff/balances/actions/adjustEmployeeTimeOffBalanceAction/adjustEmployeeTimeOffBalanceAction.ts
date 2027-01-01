"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisEmployeeTimeOffBalancesService } from "@/api/modules/timeOff/employeeTimeOffBalances/services";
import type { AdjustEmployeeTimeOffBalanceRequest } from "@/api/modules/timeOff/employeeTimeOffBalances/dto";
import type { UpdateResponse } from "@/api/models/misc";
import { toActionError } from "@/lib/errors/withActionError";

export const adjustEmployeeTimeOffBalanceAction = async (
  submission: AdjustEmployeeTimeOffBalanceActionInput
): Promise<AdjustEmployeeTimeOffBalanceActionOutput> => {
  try {
    const { balanceId, ...body } = submission;
    const data = await hrisEmployeeTimeOffBalancesService.adjust(
      balanceId,
      body
    );

    return {
      status: ActionStatus.SUCCESS,
      data,
    };
  } catch (error) {
    return toActionError(error, "adjustEmployeeTimeOffBalanceAction");
  }
};

export type AdjustEmployeeTimeOffBalanceActionInput = {
  balanceId: string;
} & AdjustEmployeeTimeOffBalanceRequest;

export type AdjustEmployeeTimeOffBalanceActionOutput = {
  status: ActionStatus;
  data?: UpdateResponse;
  errorMessage?: string;
  /** The backend's error code — ETOBB00010 is the date's, said under it. */
  code?: string;
};
