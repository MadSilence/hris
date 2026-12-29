import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { UpdateTimeOffPolicyApprovalSettingsRequest } from "@/api/modules/timeOff/timeOffPolicyApprovalSettings/dto";
import type { TimeOffPolicyApprovalSettings } from "@/models/timeOff";
import type { UpdateResponse } from "@/api/models/misc";

export class HrisApiTimeOffPolicyApprovalSettingsClient {
  private readonly BASE_PATH = "/time-off/policies";

  public async getByPolicyId(
    policyId: string
  ): Promise<TimeOffPolicyApprovalSettings> {
    return hrisApiClient.get<TimeOffPolicyApprovalSettings>(`${this.BASE_PATH}/${policyId}/approval-settings`);
  }

  public async update(
    policyId: string,
    body: UpdateTimeOffPolicyApprovalSettingsRequest
  ): Promise<UpdateResponse> {
    return hrisApiClient.put<UpdateResponse, UpdateTimeOffPolicyApprovalSettingsRequest>(
      `${this.BASE_PATH}/${policyId}/approval-settings`,
      body
    );
  }
}

export const hrisApiTimeOffPolicyApprovalSettingsClient =
  new HrisApiTimeOffPolicyApprovalSettingsClient();
