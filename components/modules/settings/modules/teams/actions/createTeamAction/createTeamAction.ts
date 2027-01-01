"use server";

import { hrisTeamsService } from "@/api/modules/teams/services";
import type { CreateTeamRequest } from "@/api/modules/teams/dto";
import type { CreateResponse } from "@/api/models/misc";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function createTeamAction(
  submission: CreateTeamActionInput,
): Promise<ActionResult<CreateResponse>> {
  return runAction("createTeamAction", () => hrisTeamsService.create(submission));
}

export type CreateTeamActionInput = CreateTeamRequest;
