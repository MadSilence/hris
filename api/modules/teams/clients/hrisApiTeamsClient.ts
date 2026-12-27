import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { TeamDTO, TeamPersonDTO, CreateTeamRequest, UpdateTeamRequest } from "@/api/modules/teams/dto";
import { teamMapper } from "@/api/modules/teams/mappers";
import type { CreateResponse, UpdateResponse } from "@/api/models/misc";
import type { Team, TeamPerson } from "@/models/teams";

export class HrisApiTeamsClient {
  private readonly BASE_PATH = "/teams";

  public async list(includeArchived = false): Promise<Team[]> {
    const dtos = await hrisApiClient.get<TeamDTO[]>(`${this.BASE_PATH}${includeArchived ? "?includeArchived=true" : ""}`);
    return teamMapper.mapDTOs(dtos);
  }

  public async people(): Promise<TeamPerson[]> {
    return hrisApiClient.get<TeamPersonDTO[]>(`${this.BASE_PATH}/people`);
  }

  public async getById(id: string): Promise<Team> {
    const dto = await hrisApiClient.get<TeamDTO>(`${this.BASE_PATH}/${id}`);
    return teamMapper.mapDTO(dto);
  }

  public async create(body: CreateTeamRequest): Promise<CreateResponse> {
    return hrisApiClient.post<CreateResponse>(this.BASE_PATH, { ...body });
  }

  public async update(id: string, body: UpdateTeamRequest): Promise<UpdateResponse> {
    return hrisApiClient.patch<UpdateResponse>(`${this.BASE_PATH}/${id}`, { ...body });
  }
}

export const hrisApiTeamsClient = new HrisApiTeamsClient();
