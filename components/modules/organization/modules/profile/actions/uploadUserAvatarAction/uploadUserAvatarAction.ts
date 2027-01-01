"use server";

import { CreateResponse } from "@/api/models/misc";
import { hrisUserAvatarService } from "@/api/modules/users/modules/userAvatar/services/hrisUserAvatarService";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function uploadUserAvatarAction(
  submission: UploadUserAvatarActionInput
): Promise<ActionResult<CreateResponse>> {
  return runAction("uploadUserAvatarAction", () => hrisUserAvatarService.uploadAvatar(submission.userId, submission.file));
}

export type UploadUserAvatarActionInput = {
  userId: string;
  file: File;
};
