import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { TimeOffPolicyEligibilityDTO } from "@/api/modules/timeOff/timeOffPolicyEligibility/dto";

export class HrisApiTimeOffPolicyEligibilityClient {
  private readonly BASE_PATH = "/time-off/policies";

  public async getByPolicyId(policyId: string): Promise<TimeOffPolicyEligibilityDTO> {
    return hrisApiClient.get<TimeOffPolicyEligibilityDTO>(
      `${this.BASE_PATH}/${policyId}/eligibility`
    );
  }
}

export const hrisApiTimeOffPolicyEligibilityClient =
  new HrisApiTimeOffPolicyEligibilityClient();
