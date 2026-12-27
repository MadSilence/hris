"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { hrisApiPublicProfileService } from "@/api/modules/publicProfile/services";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import type { NameRecording, PublicProfileUpdate } from "@/models/publicProfile";

export async function updatePublicProfileAction(input: {
  userId: string;
  update: PublicProfileUpdate;
}): Promise<ActionResult<{ id: string }>> {
  return runAction("updatePublicProfileAction", () => hrisApiPublicProfileService.update(input.userId, input.update));
}

export async function uploadNameRecordingAction(input: {
  userId: string;
  file: File;
  durationMs: number;
}): Promise<ActionResult<NameRecording>> {
  return runAction("uploadNameRecordingAction", () =>
    hrisApiPublicProfileService.uploadRecording(input.userId, input.file, input.durationMs),
  );
}

export async function deleteNameRecordingAction(input: { userId: string }): Promise<ActionResult<void>> {
  return runAction("deleteNameRecordingAction", () => hrisApiPublicProfileService.deleteRecording(input.userId));
}
