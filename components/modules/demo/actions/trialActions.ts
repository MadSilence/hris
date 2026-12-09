"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { demoService } from "@/api/modules/demo/demoService";
import { type ActionResult, toActionError } from "@/lib/errors/withActionError";
import type { TrialView } from "@/models/demo";

/** The note to the trial's person at noddo. */
export async function sendTrialNoteAction(note: string): Promise<ActionResult<TrialView>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await demoService.sendTrialNote(note) };
  } catch (error) {
    return toActionError(error, "sendTrialNoteAction");
  }
}

/** The one-time token that fills NeetoCal's booking form; null data when the form is filled by hand. */
export async function trialCallLinkAction(): Promise<ActionResult<string | null>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await demoService.trialCallLink() };
  } catch (error) {
    return toActionError(error, "trialCallLinkAction");
  }
}

/** "Got it" on the days added. */
export async function dismissTrialGrantAction(grantId: string): Promise<ActionResult<TrialView>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await demoService.dismissTrialGrant(grantId) };
  } catch (error) {
    return toActionError(error, "dismissTrialGrantAction");
  }
}
