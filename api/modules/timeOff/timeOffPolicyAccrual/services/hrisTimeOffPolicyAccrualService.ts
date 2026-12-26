import { hrisApiTimeOffPolicyAccrualClient } from "@/api/modules/timeOff/timeOffPolicyAccrual/clients";
import type { TimeOffPolicyAccrualDTO } from "@/api/modules/timeOff/timeOffPolicyAccrual/dto";

export class HrisTimeOffPolicyAccrualService {
  public async getByPolicyId(policyId: string): Promise<TimeOffPolicyAccrualDTO> {
    return hrisApiTimeOffPolicyAccrualClient.getByPolicyId(policyId);
  }
}

export const hrisTimeOffPolicyAccrualService =
  new HrisTimeOffPolicyAccrualService();
