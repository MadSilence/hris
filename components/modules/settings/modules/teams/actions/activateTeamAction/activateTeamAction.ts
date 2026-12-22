"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisTeamsService } from "@/api/modules/teams/services";
import { toActionError } from "@/lib/errors/withActionError";
import type { UnitPlacement } from "@/models/archive";

/** Restores the team. `restoreUnitIds` names the archived sub-units to bring back with it; absent or empty, it comes back alone. `placement` says where it goes when its parent is archived. */
export async function activateTeamAction(
  id: string,
  restoreUnitIds?: string[],
  placement?: UnitPlacement,
): Promise<ActivateTeamActionOutput> {
  try {
    await hrisTeamsService.activate(id, restoreUnitIds?.length || placement ? { restoreUnitIds, ...placement } : undefined);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "activateTeamAction");
  }
}

export type ActivateTeamActionOutput = {
  status: ActionStatus;
  errorMessage?: string;
};
