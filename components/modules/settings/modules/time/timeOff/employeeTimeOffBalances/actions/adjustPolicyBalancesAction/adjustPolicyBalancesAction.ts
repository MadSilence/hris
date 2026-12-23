"use server";

import type { AdjustPolicyBalancesRequest, AdjustPolicyBalancesResponse } from "@/api/modules/timeOff/employeeTimeOffBalances/dto";
import { hrisEmployeeTimeOffBalancesService } from "@/api/modules/timeOff/employeeTimeOffBalances/services";
import { ActionStatus } from "@/components/models/ActionStatus";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export async function adjustPolicyBalancesAction(input: AdjustPolicyBalancesInput): Promise<ActionResult<AdjustPolicyBalancesResponse>> {
  try {
    const { policyId, ...body } = input;
    return { status: ActionStatus.SUCCESS, data: await hrisEmployeeTimeOffBalancesService.adjustForPolicy(policyId, body) };
  } catch (error) {
    return toActionError(error, "adjustPolicyBalancesAction");
  }
}

export type AdjustPolicyBalancesInput = { policyId: string } & AdjustPolicyBalancesRequest;
