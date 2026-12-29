import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type {
  EmployeeTimeOffBalanceTransactionDTO,
  AdjustEmployeeTimeOffBalanceRequest,
  AdjustPolicyBalancesRequest,
  AdjustPolicyBalancesResponse,
} from "@/api/modules/timeOff/employeeTimeOffBalances/dto";
import { UpdateResponse } from "@/api/models/misc";
import type { EmployeeTimeOffBalance } from "@/models/timeOff";

export class HrisApiEmployeeTimeOffBalancesClient {
  private readonly BALANCES_PATH = "/time-off/balances";
  private readonly USERS_PATH = "/users";

  public async getById(id: string): Promise<EmployeeTimeOffBalance> {
    return hrisApiClient.get<EmployeeTimeOffBalance>(`${this.BALANCES_PATH}/${id}`);
  }

  public async listByUserId(
    userId: string
  ): Promise<EmployeeTimeOffBalance[]> {
    return hrisApiClient.get<EmployeeTimeOffBalance[]>(`${this.USERS_PATH}/${userId}/time-off-balances`);
  }

  public async adjust(
    id: string,
    body: AdjustEmployeeTimeOffBalanceRequest
  ): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(
      `${this.BALANCES_PATH}/${id}/adjust`,
      body as unknown as Record<string, unknown>
    );
  }

  public async adjustForPolicy(policyId: string, body: AdjustPolicyBalancesRequest): Promise<AdjustPolicyBalancesResponse> {
    return hrisApiClient.post<AdjustPolicyBalancesResponse>(
      `/time-off/policies/${policyId}/balances/adjust`,
      body as unknown as Record<string, unknown>
    );
  }

  public async listTransactions(
    id: string
  ): Promise<EmployeeTimeOffBalanceTransactionDTO[]> {
    return hrisApiClient.get<EmployeeTimeOffBalanceTransactionDTO[]>(
      `${this.BALANCES_PATH}/${id}/transactions`
    );
  }
}

export const hrisApiEmployeeTimeOffBalancesClient =
  new HrisApiEmployeeTimeOffBalancesClient();
