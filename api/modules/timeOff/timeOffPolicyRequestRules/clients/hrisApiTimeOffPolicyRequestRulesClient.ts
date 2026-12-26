import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { TimeOffPolicyRequestRulesDTO } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto";

export class HrisApiTimeOffPolicyRequestRulesClient {
  private readonly BASE_PATH = "/time-off/policies";

  public async getByPolicyId(policyId: string): Promise<TimeOffPolicyRequestRulesDTO> {
    return hrisApiClient.get<TimeOffPolicyRequestRulesDTO>(
      `${this.BASE_PATH}/${policyId}/request-rules`
    );
  }
}

export const hrisApiTimeOffPolicyRequestRulesClient =
  new HrisApiTimeOffPolicyRequestRulesClient();
