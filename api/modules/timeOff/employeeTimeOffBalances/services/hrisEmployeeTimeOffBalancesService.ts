import { hrisApiEmployeeTimeOffBalancesClient } from "@/api/modules/timeOff/employeeTimeOffBalances/clients";
import type {
  AdjustEmployeeTimeOffBalanceRequest,
  AdjustPolicyBalancesRequest,
  AdjustPolicyBalancesResponse,
  EmployeeTimeOffBalanceTransactionDTO,
} from "@/api/modules/timeOff/employeeTimeOffBalances/dto";
import { UpdateResponse } from "@/api/models/misc";
import type { EmployeeTimeOffBalance } from "@/models/timeOff";

export class HrisEmployeeTimeOffBalancesService {
  public async getById(id: string): Promise<EmployeeTimeOffBalance> {
    return hrisApiEmployeeTimeOffBalancesClient.getById(id);
  }

  public async listByUserId(
    userId: string
  ): Promise<EmployeeTimeOffBalance[]> {
    return hrisApiEmployeeTimeOffBalancesClient.listByUserId(userId);
  }

  public async adjust(
    id: string,
    body: AdjustEmployeeTimeOffBalanceRequest
  ): Promise<UpdateResponse> {
    return hrisApiEmployeeTimeOffBalancesClient.adjust(id, body);
  }

  public async adjustForPolicy(policyId: string, body: AdjustPolicyBalancesRequest): Promise<AdjustPolicyBalancesResponse> {
    return hrisApiEmployeeTimeOffBalancesClient.adjustForPolicy(policyId, body);
  }

  public async listTransactions(
    id: string
  ): Promise<EmployeeTimeOffBalanceTransactionDTO[]> {
    return hrisApiEmployeeTimeOffBalancesClient.listTransactions(id);
  }
}

export const hrisEmployeeTimeOffBalancesService =
  new HrisEmployeeTimeOffBalancesService();
