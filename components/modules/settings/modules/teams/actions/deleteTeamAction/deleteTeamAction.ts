"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisTeamsService } from "@/api/modules/teams/services";
import { toActionError } from "@/lib/errors/withActionError";

export const deleteTeamAction = async (
  id: string,
): Promise<DeleteTeamActionOutput> => {
  try {
    await hrisTeamsService.delete(id);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "deleteTeamAction");
  }
};

export type DeleteTeamActionOutput = { status: ActionStatus; errorMessage?: string };
