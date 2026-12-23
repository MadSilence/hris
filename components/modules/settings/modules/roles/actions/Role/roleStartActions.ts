"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisUserRolesService } from "@/api/modules/roles/services/hrisUserRolesService/hrisUserRolesService";
import { type ActionResult, toActionError } from "@/lib/errors/withActionError";

export type MoveRoleStartInput = { roleId: string; userId: string; from: string };
export type CancelRoleStartInput = { roleId: string; userId: string };

export const moveRoleStartAction = async (input: MoveRoleStartInput): Promise<ActionResult<never>> => {
  try {
    await hrisUserRolesService.moveRoleStart(input.roleId, input.userId, input.from);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "moveRoleStartAction");
  }
};

export const cancelRoleStartAction = async (input: CancelRoleStartInput): Promise<ActionResult<never>> => {
  try {
    await hrisUserRolesService.cancelRoleStart(input.roleId, input.userId);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "cancelRoleStartAction");
  }
};
