"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiPublicProfileService } from "@/api/modules/publicProfile/services";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";
import type { NameRecording, PublicProfileUpdate } from "@/models/publicProfile";

async function run<T>(context: string, body: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await body() };
  } catch (error) {
    return toActionError(error, context);
  }
}

export async function updatePublicProfileAction(input: {
  userId: string;
  update: PublicProfileUpdate;
}): Promise<ActionResult<{ id: string }>> {
  return run("updatePublicProfileAction", () => hrisApiPublicProfileService.update(input.userId, input.update));
}

export async function uploadNameRecordingAction(input: {
  userId: string;
  file: File;
  durationMs: number;
}): Promise<ActionResult<NameRecording>> {
  return run("uploadNameRecordingAction", () =>
    hrisApiPublicProfileService.uploadRecording(input.userId, input.file, input.durationMs),
  );
}

export async function deleteNameRecordingAction(input: { userId: string }): Promise<ActionResult<void>> {
  return run("deleteNameRecordingAction", () => hrisApiPublicProfileService.deleteRecording(input.userId));
}
