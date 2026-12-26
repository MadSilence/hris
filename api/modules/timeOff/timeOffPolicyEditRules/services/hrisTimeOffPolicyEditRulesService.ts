import { hrisApiTimeOffPolicyEditRulesClient } from "@/api/modules/timeOff/timeOffPolicyEditRules/clients";
import type { TimeOffPolicyEditRulesDTO } from "@/api/modules/timeOff/timeOffPolicyEditRules/dto";

export class HrisTimeOffPolicyEditRulesService {
  public async getByPolicyId(policyId: string): Promise<TimeOffPolicyEditRulesDTO> {
    return hrisApiTimeOffPolicyEditRulesClient.getByPolicyId(policyId);
  }
}

export const hrisTimeOffPolicyEditRulesService =
  new HrisTimeOffPolicyEditRulesService();
