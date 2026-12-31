"use server";

import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import type { InviteStateDTO, InviteUserPayload, TerminatePayload } from "@/api/modules/users/clients/hrisApiUsersClient";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import { hrisEmploymentsService } from "@/api/modules/users/modules/employments/services";
import type { RehirePayload } from "@/models/user/Employment";

/** Invite now, or on `sendOn`. `fieldErrors.email` comes back when the person has no address. */
export async function inviteUserAction(
  submission: { userId: string } & InviteUserPayload,
): Promise<ActionResult<InviteStateDTO>> {
  const { userId, ...payload } = submission;
  return runAction("inviteUserAction", () => hrisApiUsersService.invite(userId, payload));
}

/** Withdraw a scheduled invitation. */
export async function cancelInviteAction(submission: { userId: string }): Promise<ActionResult<InviteStateDTO>> {
  return runAction("cancelInviteAction", () => hrisApiUsersService.cancelInvite(submission.userId));
}

/** End the person's ability to sign in. Behind `PEOPLE.PROFILE` BLOCK; the reason is optional. */
export async function blockUserAction(
  submission: { userId: string; reason?: string | null },
): Promise<ActionResult<void>> {
  return runAction("blockUserAction", () => hrisApiUsersService.block(submission.userId, submission.reason));
}

/** Give sign-in back. The same right as blocking: whoever may take access away may return it. */
export async function unblockUserAction(
  submission: { userId: string; reason?: string | null },
): Promise<ActionResult<void>> {
  return runAction("unblockUserAction", () => hrisApiUsersService.unblock(submission.userId, submission.reason));
}

/**
 * Mail the person a link to set a new password — also the only way to lift a sign-in lock.
 * Refusals: U00025 not registered, U00026 blocked, U00027 no email, U00020 mail failed.
 */
export async function sendPasswordResetAction(submission: { userId: string }): Promise<ActionResult<void>> {
  return runAction("sendPasswordResetAction", () => hrisApiUsersService.sendPasswordReset(submission.userId));
}

/** Lifts a sign-in lock or a temporary restriction without touching the password. */
export async function unlockUserAction(submission: { userId: string }): Promise<ActionResult<void>> {
  return runAction("unlockUserAction", () => hrisApiUsersService.unlock(submission.userId));
}

/** *Set to inactive*: the person can no longer sign in, and leaves the active lists. */
export async function setInactiveAction(submission: { userId: string }): Promise<ActionResult<void>> {
  return runAction("setInactiveAction", () => hrisApiUsersService.setInactive(submission.userId));
}

/** *Set to active*: an inactive person back. */
export async function setActiveAction(submission: { userId: string }): Promise<ActionResult<void>> {
  return runAction("setActiveAction", () => hrisApiUsersService.setActive(submission.userId));
}

/** *Re-hire*: the ended employment goes to the history and a new one starts. `fieldErrors.startDate` without a date. */
export async function rehireAction(submission: { userId: string } & RehirePayload): Promise<ActionResult<void>> {
  const { userId, ...payload } = submission;
  return runAction("rehireAction", () => hrisEmploymentsService.rehire(userId, payload));
}

/** Until the re-hire's first day: the person is again the leaver they were. */
export async function cancelRehireAction(submission: { userId: string }): Promise<ActionResult<void>> {
  return runAction("cancelRehireAction", () => hrisEmploymentsService.cancelRehire(submission.userId));
}

/**
 * End employment: the last day and how the leaving is typed. Sent again with a last day still ahead, it changes the
 * ending in place. `fieldErrors.lastWorkingDay` without a date.
 */
export async function terminateUserAction(
  submission: { userId: string } & TerminatePayload,
): Promise<ActionResult<void>> {
  const { userId, ...payload } = submission;
  return runAction("terminateUserAction", () => hrisApiUsersService.terminate(userId, payload));
}

export async function deleteUserAction(
  submission: { userId: string; approverStepsTo: string | null }
): Promise<ActionResult<void>> {
  return runAction("userLifecycleActions", () => hrisApiUsersService.deleteUser(submission.userId, submission.approverStepsTo));
}
