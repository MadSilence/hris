"use server";

// Every export is an explicit `async function`: `export const x = withActionError(...)` compiles under tsc but fails
// at request time ("Server Actions must be async functions"), so the body catches with `toActionError`.

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import type { CreateUserPayload } from "@/api/modules/users/clients/hrisApiUsersClient";
import type { CreateResponse } from "@/api/models/misc";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

/** Adds a person. The result is a draft: a record, no invitation, no password. */
export async function createUserAction(payload: CreateUserPayload): Promise<ActionResult<CreateResponse>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisApiUsersService.createUser(payload) };
  } catch (error) {
    return toActionError(error, "createUserAction");
  }
}
