"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisUserRolesService } from "@/api/modules/roles/services/hrisUserRolesService/hrisUserRolesService";
import { type ActionResult, toActionError } from "@/lib/errors/withActionError";

export const assignUserRolesAction = async (
  submission: AssignUserRolesActionInput
): Promise<AssignUserRolesActionOutput> => {
  try {
    await hrisUserRolesService.changeRoles(submission.userId, submission.assignRoleIds, submission.removeRoleIds);

    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "assignUserRolesAction");
  }
};

export type AssignUserRolesActionInput = {
  userId: string;
  assignRoleIds: string[];
  removeRoleIds: string[];
};

export type AssignUserRolesActionOutput = ActionResult<never>;
