"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisLeaveTypesService } from "@/api/modules/timeOff/leaveTypes/services";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export async function reorderLeaveTypesAction(input: { ids: string[] }): Promise<ActionResult<void>> {
  try {
    await hrisLeaveTypesService.reorder(input.ids);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "reorderLeaveTypesAction");
  }
}

export async function moveAndArchiveLeaveTypeAction(input: { id: string; targetId: string }): Promise<ActionResult<void>> {
  try {
    await hrisLeaveTypesService.moveAndArchive(input.id, input.targetId);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "moveAndArchiveLeaveTypeAction");
  }
}

export async function deleteLeaveTypeAction(input: { id: string }): Promise<ActionResult<void>> {
  try {
    await hrisLeaveTypesService.delete(input.id);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "deleteLeaveTypeAction");
  }
}
