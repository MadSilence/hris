"use server";

import { hrisTeamsService } from "@/api/modules/teams/services";
import type { UpdateTeamRequest } from "@/api/modules/teams/dto";
import type { UpdateResponse } from "@/api/models/misc";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function updateTeamAction(
  id: string,
  submission: UpdateTeamActionInput,
): Promise<ActionResult<UpdateResponse>> {
  return runAction("updateTeamAction", () => hrisTeamsService.update(id, submission));
}

export type UpdateTeamActionInput = UpdateTeamRequest;
