import { hrisApiTimeOffPolicyEligibilityClient } from "@/api/modules/timeOff/timeOffPolicyEligibility/clients";
import type { TimeOffPolicyEligibilityDTO } from "@/api/modules/timeOff/timeOffPolicyEligibility/dto";

export class HrisTimeOffPolicyEligibilityService {
  public async getByPolicyId(policyId: string): Promise<TimeOffPolicyEligibilityDTO> {
    return hrisApiTimeOffPolicyEligibilityClient.getByPolicyId(policyId);
  }
}

export const hrisTimeOffPolicyEligibilityService =
  new HrisTimeOffPolicyEligibilityService();
