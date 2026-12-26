"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisEmploymentsService } from "@/api/modules/users/modules/employments/services";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";
import type { CurrentEmployment, EmploymentPayload, PlannedEmploymentPayload } from "@/models/user/Employment";

/** Add employment: a start date today or earlier takes effect now, a later one is planned. `fieldErrors.startDate`. */
export async function addEmploymentAction(
  submission: { userId: string } & EmploymentPayload,
): Promise<ActionResult<CurrentEmployment>> {
  try {
    const { userId, ...payload } = submission;
    return { status: ActionStatus.SUCCESS, data: await hrisEmploymentsService.add(userId, payload) };
  } catch (error) {
    return toActionError(error, "addEmploymentAction");
  }
}

/** Save in the Planned employment window: the whole employment as it will stand. E00409 for a stale `version`. */
export async function updatePlannedEmploymentAction(
  submission: { userId: string } & PlannedEmploymentPayload,
): Promise<ActionResult<CurrentEmployment>> {
  try {
    const { userId, ...payload } = submission;
    return { status: ActionStatus.SUCCESS, data: await hrisEmploymentsService.updatePlanned(userId, payload) };
  } catch (error) {
    return toActionError(error, "updatePlannedEmploymentAction");
  }
}

/** Remove in the Planned employment window. */
export async function removePlannedEmploymentAction(submission: { userId: string }): Promise<ActionResult<void>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisEmploymentsService.removePlanned(submission.userId) };
  } catch (error) {
    return toActionError(error, "removePlannedEmploymentAction");
  }
}
