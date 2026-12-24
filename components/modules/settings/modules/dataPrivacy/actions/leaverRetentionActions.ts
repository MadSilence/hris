"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";
import { hrisLeaverRetentionService } from "@/api/modules/leaverRetention/services";
import type { EraseLeaversResult, RetentionSettings } from "@/models/leaverRetention";

export async function setRetentionYearsAction(years: number, version: string | null): Promise<ActionResult<RetentionSettings>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisLeaverRetentionService.setYears(years, version) };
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

/** Takes "Keep one more year" back: they are due again now. */
export async function undoKeepAction(userId: string): Promise<ActionResult<void>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisLeaverRetentionService.undoKeep(userId) };
  } catch (error) {
    return toActionError(error, "undoKeepAction");
  }
}

/** Erases each ticked person on their own: one refused leaves the others erased. */
export async function eraseLeaversAction(userIds: string[]): Promise<ActionResult<EraseLeaversResult>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisLeaverRetentionService.erase(userIds) };
  } catch (error) {
    return toActionError(error, "eraseLeaversAction");
  }
}
