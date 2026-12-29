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
  TimeOffPolicySettingsDTO,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import { CreateResponse, UpdateResponse } from "@/api/models/misc";
import { hrisApiTimeOffPoliciesClient } from "@/api/modules/timeOff/timeOffPolicies/clients/";
import { TimeOffPolicy } from "@/models/timeOff";

export class HrisTimeOffPoliciesService {
  public async create(
    body: CreateTimeOffPolicyRequest
  ): Promise<CreateResponse> {
    return hrisApiTimeOffPoliciesClient.create(body);
  }

  public async list(): Promise<TimeOffPolicy[]> {
    return hrisApiTimeOffPoliciesClient.list();
  }

  /** All or nothing: a window filled from a part of the settings would save the rest away. */
  public async settings(id: string): Promise<TimeOffPolicySettingsDTO> {
    const [policy, requestRules, editRules, eligibility, accrual, tenureRules] = await Promise.all([
      hrisApiTimeOffPoliciesClient.getById(id),
      hrisApiTimeOffPoliciesClient.requestRules(id),
      hrisApiTimeOffPoliciesClient.editRules(id),
      hrisApiTimeOffPoliciesClient.eligibility(id),
      hrisApiTimeOffPoliciesClient.accrual(id),
      hrisApiTimeOffPoliciesClient.tenureRules(id),
    ]);
    return { policy, requestRules, editRules, eligibility, accrual, tenureRules: { tenureRules } };
  }

  public async save(
    id: string,
    body: SaveTimeOffPolicyRequest
  ): Promise<TimeOffPolicy> {
    return hrisApiTimeOffPoliciesClient.save(id, body);
  }

  public async duplicate(id: string, name: string): Promise<CreateResponse> {
    return hrisApiTimeOffPoliciesClient.duplicate(id, name);
  }

  public async exportPolicies(format: "csv" | "xlsx"): Promise<Response> {
    return hrisApiTimeOffPoliciesClient.exportPolicies(format);
  }

  public async history(id: string): Promise<TimeOffPolicyHistoryEntryDTO[]> {
    return hrisApiTimeOffPoliciesClient.history(id);
  }

  public async lastChange(id: string): Promise<TimeOffPolicyLastChangeDTO> {
    return hrisApiTimeOffPoliciesClient.lastChange(id);
  }

  public async setPartsSetUp(id: string, parts: TimeOffPolicyPart[]): Promise<void> {
    return hrisApiTimeOffPoliciesClient.setPartsSetUp(id, parts);
  }

  public async archiveImpact(id: string): Promise<TimeOffPolicyArchiveImpactDTO> {
    return hrisApiTimeOffPoliciesClient.archiveImpact(id);
  }

  public async belowLimit(id: string): Promise<TimeOffBelowLimitDTO> {
    return hrisApiTimeOffPoliciesClient.belowLimit(id);
  }

  public async changeImpact(id: string, body: SaveTimeOffPolicyRequest): Promise<TimeOffPolicyChangeImpactDTO> {
    return hrisApiTimeOffPoliciesClient.changeImpact(id, body);
  }

  public async plannedChange(id: string): Promise<TimeOffPolicyPlannedChangeDTO> {
    return hrisApiTimeOffPoliciesClient.plannedChange(id);
  }

  public async planChange(id: string, startsOn: string | null, change: SaveTimeOffPolicyRequest): Promise<TimeOffPolicyPlannedChangeDTO> {
    return hrisApiTimeOffPoliciesClient.planChange(id, startsOn, change);
  }

  public async removePlannedChange(id: string): Promise<void> {
    return hrisApiTimeOffPoliciesClient.removePlannedChange(id);
  }

  public async activate(id: string, resume?: TimeOffGrantChoice): Promise<UpdateResponse> {
    return hrisApiTimeOffPoliciesClient.activate(id, resume);
  }

  public async turnOff(id: string): Promise<UpdateResponse> {
    return hrisApiTimeOffPoliciesClient.turnOff(id);
  }

  public async unarchive(id: string): Promise<UpdateResponse> {
    return hrisApiTimeOffPoliciesClient.unarchive(id);
  }

  public async delete(id: string): Promise<void> {
    return hrisApiTimeOffPoliciesClient.delete(id);
  }
}

export const hrisTimeOffPoliciesService = new HrisTimeOffPoliciesService();
