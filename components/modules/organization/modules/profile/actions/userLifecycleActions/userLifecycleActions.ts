"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import type { InviteStateDTO, InviteUserPayload, TerminatePayload } from "@/api/modules/users/clients/hrisApiUsersClient";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";
import { hrisEmploymentsService } from "@/api/modules/users/modules/employments/services";
import type { RehirePayload } from "@/models/user/Employment";

/** Invite now, or on `sendOn`. `fieldErrors.email` comes back when the person has no address. */
export async function inviteUserAction(
  submission: { userId: string } & InviteUserPayload,
): Promise<ActionResult<InviteStateDTO>> {
  try {
    const { userId, ...payload } = submission;
    return { status: ActionStatus.SUCCESS, data: await hrisApiUsersService.invite(userId, payload) };
  } catch (error) {
    return toActionError(error, "inviteUserAction");
  }
}

/** Withdraw a scheduled invitation. */
export async function cancelInviteAction(submission: { userId: string }): Promise<ActionResult<InviteStateDTO>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisApiUsersService.cancelInvite(submission.userId) };
  } catch (error) {
    return toActionError(error, "cancelInviteAction");
  }
}

/** End the person's ability to sign in. Behind `PEOPLE.PROFILE` BLOCK; the reason is optional. */
export async function blockUserAction(
  submission: { userId: string; reason?: string | null },
): Promise<ActionResult<void>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisApiUsersService.block(submission.userId, submission.reason) };
  } catch (error) {
    return toActionError(error, "blockUserAction");
  }
}

/** Give sign-in back. The same right as blocking: whoever may take access away may return it. */
export async function unblockUserAction(
  submission: { userId: string; reason?: string | null },
): Promise<ActionResult<void>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisApiUsersService.unblock(submission.userId, submission.reason) };
  } catch (error) {
    return toActionError(error, "unblockUserAction");
  }
}

/**
 * Mail the person a link to set a new password — also the only way to lift a sign-in lock.
 * Refusals: U00025 not registered, U00026 blocked, U00027 no email, U00020 mail failed.
 */
export async function sendPasswordResetAction(submission: { userId: string }): Promise<ActionResult<void>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisApiUsersService.sendPasswordReset(submission.userId) };
  } catch (error) {
    return toActionError(error, "sendPasswordResetAction");
  }
}

/** Lifts a sign-in lock or a temporary restriction without touching the password. */
export async function unlockUserAction(submission: { userId: string }): Promise<ActionResult<void>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisApiUsersService.unlock(submission.userId) };
  } catch (error) {
    return toActionError(error, "unlockUserAction");
  }
}

/** *Set to inactive*: the person can no longer sign in, and leaves the active lists. */
export async function setInactiveAction(submission: { userId: string }): Promise<ActionResult<void>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisApiUsersService.setInactive(submission.userId) };
  } catch (error) {
    return toActionError(error, "setInactiveAction");
  }
}

/** *Set to active*: an inactive person back. */
export async function setActiveAction(submission: { userId: string }): Promise<ActionResult<void>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisApiUsersService.setActive(submission.userId) };
  } catch (error) {
    return toActionError(error, "setActiveAction");
  }
}

/** *Re-hire*: the ended employment goes to the history and a new one starts. `fieldErrors.startDate` without a date. */
export async function rehireAction(submission: { userId: string } & RehirePayload): Promise<ActionResult<void>> {
  try {
    const { userId, ...payload } = submission;
    return { status: ActionStatus.SUCCESS, data: await hrisEmploymentsService.rehire(userId, payload) };
  } catch (error) {
    return toActionError(error, "rehireAction");
  }
}

/** Until the re-hire's first day: the person is again the leaver they were. */
export async function cancelRehireAction(submission: { userId: string }): Promise<ActionResult<void>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisEmploymentsService.cancelRehire(submission.userId) };
  } catch (error) {
    return toActionError(error, "cancelRehireAction");
  }
}

export type LifecycleActionOutput = {
  status: ActionStatus;
  errorMessage?: string;
};

/**
 * End employment: the last day and how the leaving is typed. Sent again with a last day still ahead, it changes the
 * ending in place. `fieldErrors.lastWorkingDay` without a date.
 */
export async function terminateUserAction(
  submission: { userId: string } & TerminatePayload,
): Promise<ActionResult<void>> {
  try {
    const { userId, ...payload } = submission;
    return { status: ActionStatus.SUCCESS, data: await hrisApiUsersService.terminate(userId, payload) };
  } catch (error) {
    return toActionError(error, "terminateUserAction");
  }
}

export const changeUserStatusAction = async (
  submission: { userId: string; status: string }
): Promise<LifecycleActionOutput> => {
  try {
    await hrisApiUsersService.changeStatus(submission.userId, submission.status);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "userLifecycleActions");
  }
};

export const deleteUserAction = async (
  submission: { userId: string; approverStepsTo: string | null }
): Promise<LifecycleActionOutput> => {
  try {
    await hrisApiUsersService.deleteUser(submission.userId, submission.approverStepsTo);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "userLifecycleActions");
  }
};
