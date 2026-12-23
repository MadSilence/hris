"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisTeamsService } from "@/api/modules/teams/services";
import { toActionError } from "@/lib/errors/withActionError";

export const archiveTeamAction = async (
  id: string,
): Promise<ArchiveTeamActionOutput> => {
  try {
    await hrisTeamsService.archive(id);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "archiveTeamAction");
  }
};

export type ArchiveTeamActionOutput = { status: ActionStatus; errorMessage?: string };
