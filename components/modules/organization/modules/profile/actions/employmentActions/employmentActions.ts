"use server";

import { hrisEmploymentsService } from "@/api/modules/users/modules/employments/services";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import type { CurrentEmployment, EmploymentPayload, PlannedEmploymentPayload } from "@/models/user/Employment";

/** Add employment: a start date today or earlier takes effect now, a later one is planned. `fieldErrors.startDate`. */
export async function addEmploymentAction(
  submission: { userId: string } & EmploymentPayload,
): Promise<ActionResult<CurrentEmployment>> {
  const { userId, ...payload } = submission;
  return runAction("addEmploymentAction", () => hrisEmploymentsService.add(userId, payload));
}

/** Save in the Planned employment window: the whole employment as it will stand. E00409 for a stale `version`. */
export async function updatePlannedEmploymentAction(
  submission: { userId: string } & PlannedEmploymentPayload,
): Promise<ActionResult<CurrentEmployment>> {
  const { userId, ...payload } = submission;
  return runAction("updatePlannedEmploymentAction", () => hrisEmploymentsService.updatePlanned(userId, payload));
}

/** Remove in the Planned employment window. */
export async function removePlannedEmploymentAction(submission: { userId: string }): Promise<ActionResult<void>> {
  return runAction("removePlannedEmploymentAction", () => hrisEmploymentsService.removePlanned(submission.userId));
}
