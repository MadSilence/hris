"use server";

import type { UpdateUserSettingsRequest, UserSettingsDTO } from "@/api/modules/userSettings/dto";
import { hrisUserSettingsService } from "@/api/modules/userSettings/services";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function updateUserSettingsAction(payload: UpdateUserSettingsRequest): Promise<ActionResult<UserSettingsDTO>> {
  return runAction("updateUserSettingsAction", () => hrisUserSettingsService.updateUserSettings(payload));
}
