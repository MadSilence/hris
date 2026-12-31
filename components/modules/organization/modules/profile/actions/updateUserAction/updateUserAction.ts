"use server";

import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { toPatchPayload, type ProfilePatch } from "@/api/modules/users/toPatchPayload";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

/**
 * The person profile's one save: **one `PATCH /users/{id}`**, one transaction on the server. The server checks every
 * field the patch carries before it writes any of them, and a field the caller may not edit refuses the whole save.
 */
export async function updateUserAction(
  submission: UpdateUserActionInput
): Promise<ActionResult<void>> {
  const { userId, ...patch } = submission;
  return runAction("updateUserAction", () => hrisApiUsersService.patchUser(userId, toPatchPayload(patch)));
}

export type UpdateUserActionInput = ProfilePatch & { userId: string };
