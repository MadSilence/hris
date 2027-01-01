import { internalApiClient } from "@/components/clients/apiClient";
import type { Team, TeamPerson } from "@/models/teams";

export class TeamsService {
  public async list(includeArchived = false): Promise<Team[]> {
    return internalApiClient.get<Team[]>(`/teams${includeArchived ? "?includeArchived=true" : ""}`);
  }

  public async people(): Promise<TeamPerson[]> {
    return internalApiClient.get<TeamPerson[]>("/teams/people");
  }
}

export const teamsService = new TeamsService();
