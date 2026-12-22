import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type {
  TeamDTO,
  TeamPersonDTO,
  CreateTeamRequest,
  UpdateTeamRequest,
  DeleteTeamRequest,
  ArchiveTeamRequest,
  ActivateTeamRequest,
  TeamRestoreImpactDTO,
} from "@/api/modules/teams/dto";
import { teamMapper } from "@/api/modules/teams/mappers";
import type { CreateResponse, UpdateResponse } from "@/api/models/misc";
import type { Team, TeamPerson } from "@/models/teams";

function toBackendBody(
  body: CreateTeamRequest | UpdateTeamRequest,
): Record<string, unknown> {
  const { description, ...rest } = body;
  return { ...rest, about: description };
}

export class HrisApiTeamsClient {
  private readonly BASE_PATH = "/teams";

  public async list(includeArchived = false): Promise<Team[]> {
    const dtos = await hrisApiClient.get<TeamDTO[]>(`${this.BASE_PATH}${includeArchived ? "?includeArchived=true" : ""}`);
    return teamMapper.mapDTOs(dtos);
  }

  public async people(q?: string): Promise<TeamPerson[]> {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    const dtos = await hrisApiClient.get<TeamPersonDTO[]>(`${this.BASE_PATH}/people?${params}`);
    return dtos;
  }

  public async getById(id: string): Promise<Team> {
    const dto = await hrisApiClient.get<TeamDTO>(`${this.BASE_PATH}/${id}`);
    return teamMapper.mapDTO(dto);
  }

  public async create(body: CreateTeamRequest): Promise<CreateResponse> {
    return hrisApiClient.post<CreateResponse>(this.BASE_PATH, toBackendBody(body));
  }

  public async update(id: string, body: UpdateTeamRequest): Promise<UpdateResponse> {
    return hrisApiClient.patch<UpdateResponse>(`${this.BASE_PATH}/${id}`, toBackendBody(body));
  }

  public async archive(id: string, body?: ArchiveTeamRequest): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(
      `${this.BASE_PATH}/${id}/archive`,
      body as unknown as Record<string, unknown>,
    );
  }

  public async activate(id: string, body?: ActivateTeamRequest): Promise<UpdateResponse> {
    // No body at all when nothing is chosen: the backend reads that as "the team alone".
    return hrisApiClient.post<UpdateResponse>(
      `${this.BASE_PATH}/${id}/unarchive`,
      body?.restoreUnitIds?.length || body?.placement
        ? { ...body, restoreUnitIds: body.restoreUnitIds ?? [] }
        : undefined,
    );
  }

  /** The archived sub-units that could come back with this team, in tree order. */
  public async restoreImpact(id: string): Promise<TeamRestoreImpactDTO> {
    return hrisApiClient.get<TeamRestoreImpactDTO>(`${this.BASE_PATH}/${id}/restore-impact`);
  }

  public async delete(id: string, body: DeleteTeamRequest): Promise<void> {
    return hrisApiClient.post<void>(
      `${this.BASE_PATH}/${id}/delete`,
      body as unknown as Record<string, unknown>
    );
  }

  public async exportTree(
    id: string,
    opts: { format: "csv" | "xlsx"; includePeople: boolean },
  ): Promise<Response> {
    const params = new URLSearchParams({
      format: opts.format,
      includePeople: String(opts.includePeople),
    });
    return hrisApiClient.fetch(`${this.BASE_PATH}/${id}/export?${params}`);
  }
}

export const hrisApiTeamsClient = new HrisApiTeamsClient();
