import { hrisApiTimeOffPolicyRequestRulesClient } from "@/api/modules/timeOff/timeOffPolicyRequestRules/clients";
import type { TimeOffPolicyRequestRulesDTO } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto";

export class HrisTimeOffPolicyRequestRulesService {
  public async getByPolicyId(policyId: string): Promise<TimeOffPolicyRequestRulesDTO> {
    return hrisApiTimeOffPolicyRequestRulesClient.getByPolicyId(policyId);
  }
}

export const hrisTimeOffPolicyRequestRulesService =
  new HrisTimeOffPolicyRequestRulesService();
