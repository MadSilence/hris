import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { TimeOffPolicyAccrualDTO } from "@/api/modules/timeOff/timeOffPolicyAccrual/dto";

export class HrisApiTimeOffPolicyAccrualClient {
  private readonly BASE_PATH = "/time-off/policies";

  public async getByPolicyId(policyId: string): Promise<TimeOffPolicyAccrualDTO> {
    return hrisApiClient.get<TimeOffPolicyAccrualDTO>(
      `${this.BASE_PATH}/${policyId}/accrual`
    );
  }
}

export const hrisApiTimeOffPolicyAccrualClient =
  new HrisApiTimeOffPolicyAccrualClient();
