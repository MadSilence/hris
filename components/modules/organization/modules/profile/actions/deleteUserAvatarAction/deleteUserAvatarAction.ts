"use server";

import { hrisUserAvatarService } from "@/api/modules/users/modules/userAvatar/services/hrisUserAvatarService";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function deleteUserAvatarAction(
  submission: DeleteUserAvatarActionInput
): Promise<ActionResult<void>> {
  return runAction("deleteUserAvatarAction", () => hrisUserAvatarService.deleteAvatar(submission.userId));
}

export type DeleteUserAvatarActionInput = {
  userId: string;
};
