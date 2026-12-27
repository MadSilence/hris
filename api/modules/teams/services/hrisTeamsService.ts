import { hrisApiTeamsClient } from "@/api/modules/teams/clients";
import type { CreateTeamRequest, UpdateTeamRequest } from "@/api/modules/teams/dto";
import type { CreateResponse, UpdateResponse } from "@/api/models/misc";
import type { Team, TeamPerson } from "@/models/teams";

export class HrisTeamsService {
  public async list(includeArchived = false): Promise<Team[]> {
    return hrisApiTeamsClient.list(includeArchived);
  }

  public async people(): Promise<TeamPerson[]> {
    return hrisApiTeamsClient.people();
  }

  public async getById(id: string): Promise<Team> {
    return hrisApiTeamsClient.getById(id);
  }

  public async create(body: CreateTeamRequest): Promise<CreateResponse> {
    return hrisApiTeamsClient.create(body);
  }

  public async update(id: string, body: UpdateTeamRequest): Promise<UpdateResponse> {
    return hrisApiTeamsClient.update(id, body);
  }
}

export const hrisTeamsService = new HrisTeamsService();
