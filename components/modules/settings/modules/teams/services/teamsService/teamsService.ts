import { internalApiClient } from "@/components/clients/apiClient";
import type { Team, TeamPerson, TeamRestoreImpact } from "@/models/teams";

export class TeamsService {
  public async list(includeArchived = false): Promise<Team[]> {
    return internalApiClient.get<Team[]>(`/teams${includeArchived ? "?includeArchived=true" : ""}`);
  }

  public async people(): Promise<TeamPerson[]> {
    return internalApiClient.get<TeamPerson[]>("/teams/people");
  }

  public async restoreImpact(id: string): Promise<TeamRestoreImpact> {
    return internalApiClient.get<TeamRestoreImpact>(`/teams/${id}/restore-impact`);
  }
}

export const teamsService = new TeamsService();
