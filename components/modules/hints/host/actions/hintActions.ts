"use server";

import type { UserSettingsDTO } from "@/api/modules/userSettings/dto";
import { hrisUserSettingsService } from "@/api/modules/userSettings/services";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function hintSeenAction(hintId: string): Promise<ActionResult<UserSettingsDTO>> {
  return runAction("hintSeenAction", () => hrisUserSettingsService.dismissHint(hintId));
}

export async function reportOpenedAction(report: string): Promise<ActionResult<UserSettingsDTO>> {
  return runAction("reportOpenedAction", () => hrisUserSettingsService.reportOpened(report));
}
