"use server";

import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import { hrisLeaverRetentionService } from "@/api/modules/leaverRetention/services";
import type { EraseLeaversResult, RetentionSettings } from "@/models/leaverRetention";

export async function setRetentionYearsAction(years: number, version: string | null): Promise<ActionResult<RetentionSettings>> {
  return runAction("setRetentionYearsAction", () => hrisLeaverRetentionService.setYears(years, version));
}

export async function keepOneMoreYearAction(userId: string): Promise<ActionResult<void>> {
  return runAction("keepOneMoreYearAction", () => hrisLeaverRetentionService.keepOneMoreYear(userId));
}

/** Takes "Keep one more year" back: they are due again now. */
export async function undoKeepAction(userId: string): Promise<ActionResult<void>> {
  return runAction("undoKeepAction", () => hrisLeaverRetentionService.undoKeep(userId));
}

/** Erases each ticked person on their own: one refused leaves the others erased. */
export async function eraseLeaversAction(userIds: string[]): Promise<ActionResult<EraseLeaversResult>> {
  return runAction("eraseLeaversAction", () => hrisLeaverRetentionService.erase(userIds));
}
