import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type {
  CreateLeaveTypeRequest,
  LeaveTypeArchiveImpactDTO,
  LeaveTypeDTO,
  UpdateLeaveTypeRequest,
} from "@/api/modules/timeOff/leaveTypes/dto";
import { leaveTypeMapper } from "@/api/modules/timeOff/leaveTypes/mappers/";
import { CreateResponse, UpdateResponse } from "@/api/models/misc";
import { LeaveType } from "@/models/timeOff";

export class HrisApiLeaveTypesClient {
  private readonly BASE_PATH = "/time-off/leave-types";

  public async create(body: CreateLeaveTypeRequest): Promise<CreateResponse> {
    return hrisApiClient.post<CreateResponse>(
      `${this.BASE_PATH}/create`,
      body as unknown as Record<string, unknown>
    );
  }

  public async list(includeArchived = true): Promise<LeaveType[]> {
    const dtos = await hrisApiClient.get<LeaveTypeDTO[]>(
      `${this.BASE_PATH}?includeArchived=${includeArchived}`
    );
    return leaveTypeMapper.mapLeaveTypeDTOs(dtos);
  }

  public async getById(id: string): Promise<LeaveType> {
    const dto = await hrisApiClient.get<LeaveTypeDTO>(`${this.BASE_PATH}/${id}`);
    return leaveTypeMapper.mapLeaveTypeDTO(dto);
  }

  public async update(
    id: string,
    body: UpdateLeaveTypeRequest
  ): Promise<UpdateResponse> {
    return hrisApiClient.patch<UpdateResponse, UpdateLeaveTypeRequest>(
      `${this.BASE_PATH}/${id}`,
      body
    );
  }

  /** Archive is reversible — the verb pair is Archive / Unarchive, as everywhere else. */
  public async restore(id: string): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(`${this.BASE_PATH}/${id}/unarchive`);
  }

  public async archiveImpact(id: string, movingTo: string | null): Promise<LeaveTypeArchiveImpactDTO> {
    return hrisApiClient.get<LeaveTypeArchiveImpactDTO>(`${this.BASE_PATH}/${id}/archive-impact${movingTo ? `?movingTo=${encodeURIComponent(movingTo)}` : ""}`);
  }

  public async archive(id: string): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(`${this.BASE_PATH}/${id}/archive`);
  }

  /** The policies in force go to `targetId`, then the category is archived: both or neither. */
  public async moveAndArchive(id: string, targetId: string): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(`${this.BASE_PATH}/${id}/move-and-archive`, { targetId });
  }

  public async reorder(ids: string[]): Promise<void> {
    await hrisApiClient.put<void, { ids: string[] }>(`${this.BASE_PATH}/order`, { ids });
  }

  /** For good, and only an archived one nothing was ever put in. */
  public async delete(id: string): Promise<void> {
    await hrisApiClient.delete<void>(`${this.BASE_PATH}/${id}`);
  }
}

export const hrisApiLeaveTypesClient = new HrisApiLeaveTypesClient();
