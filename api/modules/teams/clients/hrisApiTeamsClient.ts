import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type {
  TeamDTO,
  TeamTreeNodeDTO,
  TeamSummaryDTO,
  TeamPersonDTO,
  CreateTeamRequest,
  UpdateTeamRequest,
  MoveTeamRequest,
  DeleteTeamRequest,
  ArchiveTeamRequest,
  ActivateTeamRequest,
  TeamRestoreImpactDTO,
} from "@/api/modules/teams/dto";
import { teamMapper } from "@/api/modules/teams/mappers";
import type { CreateResponse, UpdateResponse } from "@/api/models/misc";
import type { Team, TeamTreeNode, TeamSummary, TeamPerson } from "@/models/teams";

function toBackendBody(
  body: CreateTeamRequest | UpdateTeamRequest,
): Record<string, unknown> {
  const { description, ...rest } = body;
  return { ...rest, about: description };
}

export class HrisApiTeamsClient {
  private readonly BASE_PATH = "/teams";

  public async list(): Promise<Team[]> {
    const dtos = await hrisApiClient.get<TeamDTO[]>(this.BASE_PATH);
    return teamMapper.mapDTOs(dtos);
  }

  public async tree(nested: boolean, includeArchived = false): Promise<TeamTreeNode[]> {
    const params = new URLSearchParams({ nested: String(nested) });
    if (includeArchived) params.set("includeArchived", "true");
    const dtos = await hrisApiClient.get<TeamTreeNodeDTO[]>(
      `${this.BASE_PATH}/tree?${params}`
    );
    return teamMapper.mapTreeNodeDTOs(dtos);
  }

  public async summary(includeArchived = false): Promise<TeamSummary> {
    const params = new URLSearchParams();
    if (includeArchived) params.set("includeArchived", "true");
    const dto = await hrisApiClient.get<TeamSummaryDTO>(`${this.BASE_PATH}/summary?${params}`);
    return { peopleAssigned: dto.peopleAssigned, unitsTotal: dto.unitsTotal };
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

  public async move(id: string, body: MoveTeamRequest): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(
      `${this.BASE_PATH}/${id}/move`,
      body as unknown as Record<string, unknown>,
    );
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
    opts: { format: "csv" | "xlsx"; includeSubNodes: boolean; includePeople: boolean },
  ): Promise<Response> {
    const params = new URLSearchParams({
      format: opts.format,
      includeSubNodes: String(opts.includeSubNodes),
      includePeople: String(opts.includePeople),
    });
    return hrisApiClient.fetch(`${this.BASE_PATH}/${id}/export?${params}`);
  }
}

export const hrisApiTeamsClient = new HrisApiTeamsClient();
