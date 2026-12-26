import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { TimeOffPolicyEditRulesDTO } from "@/api/modules/timeOff/timeOffPolicyEditRules/dto";

export class HrisApiTimeOffPolicyEditRulesClient {
  private readonly BASE_PATH = "/time-off/policies";

  public async getByPolicyId(policyId: string): Promise<TimeOffPolicyEditRulesDTO> {
    return hrisApiClient.get<TimeOffPolicyEditRulesDTO>(
      `${this.BASE_PATH}/${policyId}/edit-rules`
    );
  }
}

export const hrisApiTimeOffPolicyEditRulesClient =
  new HrisApiTimeOffPolicyEditRulesClient();
