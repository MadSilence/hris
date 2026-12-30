"use server";

// Every export is an explicit `async function` : Next refuses anything else in a "use server" file.

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisFirstRunService } from "@/api/modules/firstRun/services";
import type {
  CompanySetupDTO,
  CompanySetupSubmitRequest,
  UpdateUserSettingsRequest,
  UserSettingsDTO,
} from "@/api/modules/firstRun/dto";
import { runAction, toActionError, type ActionResult } from "@/lib/errors/withActionError";

/**
 * Stores the owner's answers and starts building the company. Returns once the answers are written; the screen
 * follows the work with `GET /company-setup`. A second submit while the first runs is refused (CST0002).
 */
export async function submitCompanySetupAction(
  payload: CompanySetupSubmitRequest,
): Promise<ActionResult<CompanySetupDTO>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisFirstRunService.submitCompanySetup(payload) };
  } catch (error) {
    return toActionError(error, "submitCompanySetupAction");
  }
}

export async function updateUserSettingsAction(
  payload: UpdateUserSettingsRequest,
): Promise<ActionResult<UserSettingsDTO>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisFirstRunService.updateUserSettings(payload) };
  } catch (error) {
    return toActionError(error, "updateUserSettingsAction");
  }
}

/** Closes one page hint for this person, on every device. */
export async function dismissHintAction(hintId: string): Promise<ActionResult<UserSettingsDTO>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisFirstRunService.dismissHint(hintId) };
  } catch (error) {
    return toActionError(error, "dismissHintAction");
  }
}

/** Shows one page hint again. */
export async function restoreHintAction(hintId: string): Promise<ActionResult<UserSettingsDTO>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisFirstRunService.restoreHint(hintId) };
  } catch (error) {
    return toActionError(error, "restoreHintAction");
  }
}

/** Puts Home's "Finish your profile" away: for a month, and for good the third time. */
export async function skipFinishProfileAction(): Promise<ActionResult<void>> {
  return runAction("skipFinishProfileAction", () => hrisFirstRunService.skipFinishProfile());
}

/** Finished or skipped — the same answer, and the reason this is one action and not two. */
export async function completeWelcomeAction(): Promise<ActionResult<void>> {
  try {
    await hrisFirstRunService.completeWelcome();
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "completeWelcomeAction");
  }
}
