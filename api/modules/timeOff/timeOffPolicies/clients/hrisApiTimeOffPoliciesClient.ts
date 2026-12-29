import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type {
  CreateTimeOffPolicyRequest,
  SaveTimeOffPolicyRequest,
  TimeOffGrantChoice,
  TimeOffBelowLimitDTO, TimeOffPolicyArchiveImpactDTO,
  TimeOffPolicyChangeImpactDTO,
  TimeOffPolicyHistoryEntryDTO,
  TimeOffPolicyLastChangeDTO,
  TimeOffPolicyPart,
  TimeOffPolicyPlannedChangeDTO,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import type { TimeOffPolicyAccrualDTO } from "@/api/modules/timeOff/timeOffPolicyAccrual/dto";
import type { TimeOffPolicyEditRulesDTO } from "@/api/modules/timeOff/timeOffPolicyEditRules/dto";
import type { TimeOffPolicyEligibilityDTO } from "@/api/modules/timeOff/timeOffPolicyEligibility/dto";
import type { TimeOffPolicyRequestRulesDTO } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto";
import type { TimeOffPolicyTenureRuleDTO } from "@/api/modules/timeOff/timeOffPolicyTenureRules/dto";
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
    return hrisApiClient.get<TimeOffPolicy[]>(this.BASE_PATH);
  }

  public async getById(id: string): Promise<TimeOffPolicy> {
    return hrisApiClient.get<TimeOffPolicy>(`${this.BASE_PATH}/${id}`);
  }

  public async requestRules(id: string): Promise<TimeOffPolicyRequestRulesDTO> {
    return hrisApiClient.get<TimeOffPolicyRequestRulesDTO>(`${this.BASE_PATH}/${id}/request-rules`);
  }

  public async editRules(id: string): Promise<TimeOffPolicyEditRulesDTO> {
    return hrisApiClient.get<TimeOffPolicyEditRulesDTO>(`${this.BASE_PATH}/${id}/edit-rules`);
  }

  public async eligibility(id: string): Promise<TimeOffPolicyEligibilityDTO> {
    return hrisApiClient.get<TimeOffPolicyEligibilityDTO>(`${this.BASE_PATH}/${id}/eligibility`);
  }

  public async accrual(id: string): Promise<TimeOffPolicyAccrualDTO> {
    return hrisApiClient.get<TimeOffPolicyAccrualDTO>(`${this.BASE_PATH}/${id}/accrual`);
  }

  public async tenureRules(id: string): Promise<TimeOffPolicyTenureRuleDTO[]> {
    return hrisApiClient.get<TimeOffPolicyTenureRuleDTO[]>(`${this.BASE_PATH}/${id}/tenure-rules`);
  }

  /** The whole policy in one call. See SaveTimeOffPolicyRequest for why. */
  public async save(
    id: string,
    body: SaveTimeOffPolicyRequest
  ): Promise<TimeOffPolicy> {
    return hrisApiClient.put<TimeOffPolicy, SaveTimeOffPolicyRequest>(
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

  public async belowLimit(id: string): Promise<TimeOffBelowLimitDTO> {
    return hrisApiClient.get<TimeOffBelowLimitDTO>(`${this.BASE_PATH}/${id}/below-limit`);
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

  public async turnOff(id: string): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(`${this.BASE_PATH}/${id}/turn-off`);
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
