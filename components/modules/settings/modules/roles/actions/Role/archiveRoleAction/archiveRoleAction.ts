"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiRolesService } from "@/api/modules/roles/services/hrisRolesService/hrisApiRolesService";
import { type ActionResult, toActionError } from "@/lib/errors/withActionError";

/**
 * An archived role stays with its people and gives them nothing; restoring gives all of them its access again.
 * Either way their access is recomputed, so no stale token carries the old answer.
 */
export const archiveRoleAction = async (
  submission: ArchiveRoleActionInput
): Promise<ArchiveRoleActionOutput> => {
  try {
    if (submission.archived) {
      await hrisApiRolesService.archiveRole(submission.id);
    } else {
      await hrisApiRolesService.restoreRole(submission.id);
    }
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "archiveRoleAction");
  }
};

export type ArchiveRoleActionInput = {
  id: string;
  /** true = archive, false = restore. */
  archived: boolean;
};

export type ArchiveRoleActionOutput = ActionResult<never>;
