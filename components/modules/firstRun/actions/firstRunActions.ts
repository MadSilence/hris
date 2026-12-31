"use server";

// Every export is an explicit `async function` : Next refuses anything else in a "use server" file.

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisFirstRunService } from "@/api/modules/firstRun/services";
import type { CompanySetupDTO, CompanySetupSubmitRequest } from "@/api/modules/firstRun/dto";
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
