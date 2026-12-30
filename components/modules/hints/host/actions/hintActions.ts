"use server";

import type { UserSettingsDTO } from "@/api/modules/firstRun/dto";
import { hrisFirstRunService } from "@/api/modules/firstRun/services";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function hintSeenAction(hintId: string): Promise<ActionResult<UserSettingsDTO>> {
  return runAction("hintSeenAction", () => hrisFirstRunService.dismissHint(hintId));
}

export async function reportOpenedAction(report: string): Promise<ActionResult<UserSettingsDTO>> {
  return runAction("reportOpenedAction", () => hrisFirstRunService.reportOpened(report));
}
