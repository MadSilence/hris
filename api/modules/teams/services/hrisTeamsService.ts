import { hrisApiTeamsClient } from "@/api/modules/teams/clients";
import type {
  CreateTeamRequest,
  UpdateTeamRequest,
  DeleteTeamRequest,
  ArchiveTeamRequest,
  ActivateTeamRequest,
} from "@/api/modules/teams/dto";
import type { CreateResponse, UpdateResponse } from "@/api/models/misc";
import type { Team, TeamPerson, TeamRestoreImpact } from "@/models/teams";

export class HrisTeamsService {
  public async list(includeArchived = false): Promise<Team[]> {
    return hrisApiTeamsClient.list(includeArchived);
  }

  public async people(q?: string): Promise<TeamPerson[]> {
    return hrisApiTeamsClient.people(q);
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

  public async archive(id: string, body?: ArchiveTeamRequest): Promise<UpdateResponse> {
    return hrisApiTeamsClient.archive(id, body);
  }

  public async activate(id: string, body?: ActivateTeamRequest): Promise<UpdateResponse> {
    return hrisApiTeamsClient.activate(id, body);
  }

  public async restoreImpact(id: string): Promise<TeamRestoreImpact> {
    const dto = await hrisApiTeamsClient.restoreImpact(id);
    return {
      archivedUnits: dto.archivedUnits.map((unit) => ({ ...unit })),
      pausedRules: dto.pausedRules,
      archivedParents: dto.archivedParents,
    };
  }

  public async delete(id: string, body: DeleteTeamRequest): Promise<void> {
    return hrisApiTeamsClient.delete(id, body);
  }

  public async exportTree(
    id: string,
    opts: { format: "csv" | "xlsx"; includePeople: boolean },
  ): Promise<Response> {
    return hrisApiTeamsClient.exportTree(id, opts);
  }
}

export const hrisTeamsService = new HrisTeamsService();
