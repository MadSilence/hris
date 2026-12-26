"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { toPatchPayload, type ProfilePatch } from "@/api/modules/users/toPatchPayload";
import { toActionError } from "@/lib/errors/withActionError";

/**
 * The person profile's one save: **one `PATCH /users/{id}`**, one transaction on the server. The server checks every
 * field the patch carries before it writes any of them, and a field the caller may not edit refuses the whole save.
 */
export async function updateUserAction(
  submission: UpdateUserActionInput
): Promise<UpdateUserActionOutput> {
  try {
    const { userId, ...patch } = submission;
    await hrisApiUsersService.patchUser(userId, toPatchPayload(patch));
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "updateUserAction");
  }
}

export type UpdateUserActionInput = ProfilePatch & { userId: string };

export type UpdateUserActionOutput = {
  status: ActionStatus;
  errorMessage?: string;
  /** A refusal tied to one field — `teamIds` for a last team taken away — goes under that field. */
  fieldErrors?: Record<string, string>;
};
