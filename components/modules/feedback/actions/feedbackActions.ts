"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiFeedbackService } from "@/api/modules/feedback/services";
import type { FeedbackReceivedDTO, SendFeedbackRequest } from "@/api/modules/feedback/dto";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

/**
 * Sends feedback to the vendor. A refusal comes back in the envelope — `FB00002` with `fieldErrors.message` for the
 * field, `FB00001` for the day's limit — so the dialog stays open with what was typed.
 */
export async function sendFeedbackAction(request: SendFeedbackRequest): Promise<ActionResult<FeedbackReceivedDTO>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisApiFeedbackService.send(request) };
  } catch (error) {
    return toActionError(error, "sendFeedbackAction");
  }
}
