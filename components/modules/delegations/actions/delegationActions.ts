"use server";

// Every export is an explicit `async function` — a `const` does not survive as a server action.

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisDelegationsService } from "@/api/modules/delegations/services";
import type { DelegationsDTO, PersonDelegateDTO } from "@/api/modules/delegations/dto";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

/** `null` goes back to the line manager. */
export async function chooseDelegateAction(delegateUserId: string | null): Promise<ActionResult<DelegationsDTO>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisDelegationsService.chooseDelegate(delegateUserId) };
  } catch (error) {
    return toActionError(error, "chooseDelegateAction");
  }
}

/** An Admin or the owner picks for somebody else; `null` goes back to that person's line manager. */
export async function chooseDelegateForPersonAction(
  userId: string,
  delegateUserId: string | null,
): Promise<ActionResult<PersonDelegateDTO>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisDelegationsService.chooseForPerson(userId, delegateUserId) };
  } catch (error) {
    return toActionError(error, "chooseDelegateForPersonAction");
  }
}
