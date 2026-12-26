import { hrisApiTimeOffPolicyTenureRulesClient } from "@/api/modules/timeOff/timeOffPolicyTenureRules/clients";
import type { TimeOffPolicyTenureRuleDTO } from "@/api/modules/timeOff/timeOffPolicyTenureRules/dto";

export class HrisTimeOffPolicyTenureRulesService {
  public async getByPolicyId(policyId: string): Promise<TimeOffPolicyTenureRuleDTO[]> {
    return hrisApiTimeOffPolicyTenureRulesClient.getByPolicyId(policyId);
  }
}

export const hrisTimeOffPolicyTenureRulesService =
  new HrisTimeOffPolicyTenureRulesService();
