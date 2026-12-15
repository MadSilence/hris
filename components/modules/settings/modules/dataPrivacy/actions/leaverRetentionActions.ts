"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";
import { hrisLeaverRetentionService } from "@/api/modules/leaverRetention/services";
import type { DeleteLeaversResult, RetentionSettings } from "@/models/leaverRetention";

export async function setRetentionYearsAction(years: number): Promise<ActionResult<RetentionSettings>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisLeaverRetentionService.setYears(years) };
  } catch (error) {
    return toActionError(error, "setRetentionYearsAction");
  }
}

export async function keepOneMoreYearAction(userId: string): Promise<ActionResult<void>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisLeaverRetentionService.keepOneMoreYear(userId) };
  } catch (error) {
    return toActionError(error, "keepOneMoreYearAction");
  }
}

/** Deletes each ticked person on their own: one refused leaves the others deleted. */
export async function deleteLeaversAction(userIds: string[]): Promise<ActionResult<DeleteLeaversResult>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisLeaverRetentionService.delete(userIds) };
  } catch (error) {
    return toActionError(error, "deleteLeaversAction");
  }
}
