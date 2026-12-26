import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { TimeOffPolicyTenureRuleDTO } from "@/api/modules/timeOff/timeOffPolicyTenureRules/dto";

export class HrisApiTimeOffPolicyTenureRulesClient {
  private readonly BASE_PATH = "/time-off/policies";

  public async getByPolicyId(policyId: string): Promise<TimeOffPolicyTenureRuleDTO[]> {
    return hrisApiClient.get<TimeOffPolicyTenureRuleDTO[]>(
      `${this.BASE_PATH}/${policyId}/tenure-rules`
    );
  }
}

export const hrisApiTimeOffPolicyTenureRulesClient =
  new HrisApiTimeOffPolicyTenureRulesClient();
