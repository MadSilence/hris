"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisTimeOffRequestsService } from "@/api/modules/timeOff/timeOffRequests/services";
import type { UpdateResponse } from "@/api/models/misc";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export type RejectAnywayActionInput = {
  requestId: string;
  /** Optional; the person is shown it. */
  comment?: string;
  /** The version the reader saw. */
  version?: number | null;
};

/**
 * Reject Anyway: an administrator decides over the approval chain; approving goes through Undo. Whether they may
 * is the backend's answer (PEOPLE.TIME_OFF MANAGE reaching the requester); this only carries the ask.
 */
export async function rejectAnywayTimeOffRequestAction(
  input: RejectAnywayActionInput,
): Promise<ActionResult<UpdateResponse>> {
  try {
    return {
      status: ActionStatus.SUCCESS,
      data: await hrisTimeOffRequestsService.rejectAnyway(input.requestId, input.comment, input.version),
    };
  } catch (error) {
    return toActionError(error, "rejectAnywayTimeOffRequestAction");
  }
}
