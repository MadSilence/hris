import { internalApiClient } from "@/components/clients/apiClient";
import type { TimeOffPolicy } from "@/models/timeOff";
import type {
  SaveTimeOffPolicyRequest,
  TimeOffPolicyArchiveImpactDTO,
  TimeOffPolicyChangeImpactDTO,
  TimeOffPolicyEditImpactDTO,
  TimeOffPolicyHistoryEntryDTO,
  TimeOffPolicyLastChangeDTO,
  TimeOffPolicyPlannedChangeDTO,
} from "@/api/modules/timeOff/timeOffPolicies/dto";

export class TimeOffPoliciesService {
  public async list(): Promise<TimeOffPolicy[]> {
    return internalApiClient.get<TimeOffPolicy[]>("/time-off/policies");
  }

  public async getById(id: string): Promise<TimeOffPolicy> {
    return internalApiClient.get<TimeOffPolicy>(`/time-off/policies/${id}`);
  }

  /** What saving this body would touch. Writes nothing. */
  public async changeImpact(id: string, body: SaveTimeOffPolicyRequest): Promise<TimeOffPolicyChangeImpactDTO> {
    return internalApiClient.post<TimeOffPolicyChangeImpactDTO>(
      `/time-off/policies/${id}/change-impact`,
      body as unknown as Record<string, unknown>
    );
  }

  public async plannedChange(id: string): Promise<TimeOffPolicyPlannedChangeDTO> {
    return internalApiClient.get<TimeOffPolicyPlannedChangeDTO>(`/time-off/policies/${id}/planned-change`);
  }

  /** Whom archiving it touches and what each loses. */
  public async archiveImpact(id: string): Promise<TimeOffPolicyArchiveImpactDTO> {
    return internalApiClient.get<TimeOffPolicyArchiveImpactDTO>(`/time-off/policies/${id}/archive-impact`);
  }

  /** Every change of its settings, the newest first. */
  public async history(id: string): Promise<TimeOffPolicyHistoryEntryDTO[]> {
    return internalApiClient.get<TimeOffPolicyHistoryEntryDTO[]>(`/time-off/policies/${id}/history`);
  }

  public async lastChange(id: string): Promise<TimeOffPolicyLastChangeDTO> {
    return internalApiClient.get<TimeOffPolicyLastChangeDTO>(`/time-off/policies/${id}/last-change`);
  }

  /** What is already standing under the rules an edit would change. */
  public async editImpact(id: string): Promise<TimeOffPolicyEditImpactDTO> {
    return internalApiClient.get<TimeOffPolicyEditImpactDTO>(
      `/time-off/policies/${id}/edit-impact`
    );
  }
}

export const timeOffPoliciesService = new TimeOffPoliciesService();
