"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisOAuthService } from "@/api/modules/oauth/services";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export type DecideOAuthInput = { approve: boolean; params: Record<string, string> };

/** The person's answer to an outside client: where to send their browser back, with a code or a refusal. */
export async function decideOAuthAction(input: DecideOAuthInput): Promise<ActionResult<string>> {
  try {
    const answer = await hrisOAuthService.decide(input.approve, input.params);
    return { status: ActionStatus.SUCCESS, data: answer.redirect ?? "" };
  } catch (error) {
    return toActionError(error, "decideOAuthAction");
  }
}
