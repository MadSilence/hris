"use server";

// Every export is an explicit `async function`: an exported `const` compiles under tsc but fails
// at request time ("Server Actions must be async functions"), so the body catches with `toActionError`.

import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import type { CreateUserPayload } from "@/api/modules/users/clients/hrisApiUsersClient";
import type { CreateResponse } from "@/api/models/misc";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

/** Adds a person. The result is a draft: a record, no invitation, no password. */
export async function createUserAction(payload: CreateUserPayload): Promise<ActionResult<CreateResponse>> {
  return runAction("createUserAction", () => hrisApiUsersService.createUser(payload));
}
