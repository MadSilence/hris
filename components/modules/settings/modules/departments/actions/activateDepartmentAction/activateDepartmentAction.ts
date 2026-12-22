"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisDepartmentsService } from "@/api/modules/departments/services";
import { toActionError } from "@/lib/errors/withActionError";
import type { UnitPlacement } from "@/models/archive";

/**
 * Restores the department. `restoreUnitIds` names the archived sub-units chosen to come back with it;
 * absent or empty, it comes back alone. `placement` says where it goes when its parent is archived.
 */
export async function activateDepartmentAction(
  id: string,
  restoreUnitIds?: string[],
  placement?: UnitPlacement,
): Promise<ActivateDepartmentActionOutput> {
  try {
    await hrisDepartmentsService.activate(id, restoreUnitIds?.length || placement ? { restoreUnitIds, ...placement } : undefined);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "activateDepartmentAction");
  }
}

export type ActivateDepartmentActionOutput = {
  status: ActionStatus;
  errorMessage?: string;
};
