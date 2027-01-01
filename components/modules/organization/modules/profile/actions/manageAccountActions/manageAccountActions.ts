"use server";

// Every export is an explicit `async function` — a `const` does not survive as a server action.

import { hrisUserAccountService } from "@/api/modules/userAccount/services";
import type { SignInProvider } from "@/api/modules/userAccount/dto";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

/** Logs a person out of one device (Manage account › Sessions › Log out). */
export async function endPersonSessionAction(userId: string, sessionId: string): Promise<ActionResult<void>> {
  return runAction("endPersonSessionAction", () => hrisUserAccountService.endSession(userId, sessionId));
}

/** Unlinks a person's own Google or Microsoft account; the last way in is refused by Java (LAST_WAY_IN). */
export async function unlinkPersonSignInAccountAction(
  userId: string,
  provider: SignInProvider,
): Promise<ActionResult<void>> {
  return runAction("unlinkPersonSignInAccountAction", () => hrisUserAccountService.unlinkAccount(userId, provider));
}
