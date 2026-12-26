"use server";

import { toActionError, type ActionResult } from "@/lib/errors/withActionError";
import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiAssignmentsService } from "@/api/modules/assignments/services/hrisAssignmentsService";
import type { AssignedUsersParams } from "@/api/modules/assignments/clients/hrisApiAssignmentsClient";
import type { AssignedUsersPage } from "@/models/assignedUser";
import type {
  AssignmentApplyDTO,
  AssignmentPreviewDTO,
  AssignmentRequest,
} from "@/api/modules/assignments/dto/AssignmentDTO";

/** The common envelope: its `code` is what tells "confirm it is you" (AUTH00009) from a refusal. */
export type AssignmentActionResult<T> = ActionResult<T>;

export async function assignmentPreviewAction(
  basePath: string,
  id: string,
  body: AssignmentRequest,
): Promise<AssignmentActionResult<AssignmentPreviewDTO>> {
  try {
    const data = await hrisApiAssignmentsService.preview(basePath, id, body);
    return { status: ActionStatus.SUCCESS, data };
  } catch (error) {
    return toActionError(error, "assignmentActions");
  }
}

export async function assignmentApplyAction(
  basePath: string,
  id: string,
  body: AssignmentRequest,
): Promise<AssignmentActionResult<AssignmentApplyDTO>> {
  try {
    const data = await hrisApiAssignmentsService.apply(basePath, id, body);
    return { status: ActionStatus.SUCCESS, data };
  } catch (error) {
    return toActionError(error, "assignmentActions");
  }
}

export async function unassignUserAction(
  basePath: string,
  id: string,
  userId: string,
): Promise<AssignmentActionResult<void>> {
  try {
    await hrisApiAssignmentsService.unassignUser(basePath, id, userId);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "assignmentActions");
  }
}

export async function assignedUsersAction(
  basePath: string,
  id: string,
  params: AssignedUsersParams,
): Promise<AssignmentActionResult<AssignedUsersPage>> {
  try {
    const data = await hrisApiAssignmentsService.listUsers(basePath, id, params);
    return { status: ActionStatus.SUCCESS, data };
  } catch (error) {
    return toActionError(error, "assignmentActions");
  }
}
