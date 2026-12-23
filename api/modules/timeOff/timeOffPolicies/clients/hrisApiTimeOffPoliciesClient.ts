import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type {
  CreateTimeOffPolicyRequest,
  TimeOffPolicyDTO,
  SaveTimeOffPolicyRequest,
  TimeOffGrantChoice,
  TimeOffPolicyArchiveImpactDTO,
  TimeOffPolicyChangeImpactDTO,
  TimeOffPolicyEditImpactDTO,
  TimeOffPolicyHistoryEntryDTO,
  TimeOffPolicyLastChangeDTO,
  TimeOffPolicyPart,
  TimeOffPolicyPlannedChangeDTO,
  UpdateTimeOffPolicyRequest,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import { timeOffPolicyMapper } from "@/api/modules/timeOff/timeOffPolicies/mappers/";
import { CreateResponse, UpdateResponse } from "@/api/models/misc";
import { TimeOffPolicy } from "@/models/timeOff";

export class HrisApiTimeOffPoliciesClient {
  private readonly BASE_PATH = "/time-off/policies";

  public async create(
    body: CreateTimeOffPolicyRequest
  ): Promise<CreateResponse> {
    return hrisApiClient.post<CreateResponse>(
      `${this.BASE_PATH}/create`,
      body as unknown as Record<string, unknown>
    );
  }

  public async list(): Promise<TimeOffPolicy[]> {
    const dtos = await hrisApiClient.get<TimeOffPolicyDTO[]>(this.BASE_PATH);
    return timeOffPolicyMapper.mapTimeOffPolicyDTOs(dtos);
  }

  public async getById(id: string): Promise<TimeOffPolicy> {
    const dto = await hrisApiClient.get<TimeOffPolicyDTO>(
      `${this.BASE_PATH}/${id}`
    );

    return timeOffPolicyMapper.mapTimeOffPolicyDTO(dto);
  }

  public async update(
    id: string,
    body: UpdateTimeOffPolicyRequest
  ): Promise<UpdateResponse> {
    return hrisApiClient.patch<UpdateResponse, UpdateTimeOffPolicyRequest>(
      `${this.BASE_PATH}/${id}`,
      body
    );
  }

  /** The whole policy in one call. See SaveTimeOffPolicyRequest for why. */
  public async save(
    id: string,
    body: SaveTimeOffPolicyRequest
  ): Promise<TimeOffPolicyDTO> {
    return hrisApiClient.put<TimeOffPolicyDTO, SaveTimeOffPolicyRequest>(
      `${this.BASE_PATH}/${id}`,
      body
    );
  }

  /** Copy a policy and everything hanging off it, as a draft. */
  public async duplicate(id: string, name: string): Promise<CreateResponse> {
    return hrisApiClient.post<CreateResponse>(`${this.BASE_PATH}/${id}/duplicate`, {
      name,
    });
  }

  public async exportPolicies(format: "csv" | "xlsx"): Promise<Response> {
    return hrisApiClient.fetch(`${this.BASE_PATH}/export?format=${format}`);
  }

  public async editImpact(id: string): Promise<TimeOffPolicyEditImpactDTO> {
    return hrisApiClient.get<TimeOffPolicyEditImpactDTO>(
      `${this.BASE_PATH}/${id}/edit-impact`
    );
  }

  public async history(id: string): Promise<TimeOffPolicyHistoryEntryDTO[]> {
    return hrisApiClient.get<TimeOffPolicyHistoryEntryDTO[]>(`${this.BASE_PATH}/${id}/history`);
  }

  public async lastChange(id: string): Promise<TimeOffPolicyLastChangeDTO> {
    return hrisApiClient.get<TimeOffPolicyLastChangeDTO>(`${this.BASE_PATH}/${id}/last-change`);
  }

  public async setPartsSetUp(id: string, parts: TimeOffPolicyPart[]): Promise<void> {
    await hrisApiClient.put<void>(`${this.BASE_PATH}/${id}/parts-set-up`, { parts });
  }

  public async archiveImpact(id: string): Promise<TimeOffPolicyArchiveImpactDTO> {
    return hrisApiClient.get<TimeOffPolicyArchiveImpactDTO>(`${this.BASE_PATH}/${id}/archive-impact`);
  }

  /** What saving this body would do to requests already filed. Writes nothing. */
  public async changeImpact(id: string, body: SaveTimeOffPolicyRequest): Promise<TimeOffPolicyChangeImpactDTO> {
    return hrisApiClient.post<TimeOffPolicyChangeImpactDTO>(
      `${this.BASE_PATH}/${id}/change-impact`,
      body as unknown as Record<string, unknown>
    );
  }

  public async plannedChange(id: string): Promise<TimeOffPolicyPlannedChangeDTO> {
    return hrisApiClient.get<TimeOffPolicyPlannedChangeDTO>(`${this.BASE_PATH}/${id}/planned-change`);
  }

  /** The same save on a later day, in place of the change already planned. */
  public async planChange(id: string, startsOn: string | null, change: SaveTimeOffPolicyRequest): Promise<TimeOffPolicyPlannedChangeDTO> {
    return hrisApiClient.put<TimeOffPolicyPlannedChangeDTO>(`${this.BASE_PATH}/${id}/planned-change`, { startsOn, change });
  }

  public async removePlannedChange(id: string): Promise<void> {
    await hrisApiClient.delete<void>(`${this.BASE_PATH}/${id}/planned-change`);
  }

  public async activate(id: string, resume?: TimeOffGrantChoice): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(
      `${this.BASE_PATH}/${id}/activate`,
      { resume: resume ?? null }
    );
  }

  /** The inverse of {@link archive}. Brings the policy back as a DRAFT, never straight to ACTIVE. */
  public async unarchive(id: string): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(
      `${this.BASE_PATH}/${id}/unarchive`
    );
  }

  public async delete(id: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/${id}/delete`);
  }
}

export const hrisApiTimeOffPoliciesClient =
  new HrisApiTimeOffPoliciesClient();
