import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { CurrentEmployment, EarlierService, Employment, EmploymentPayload, LeaveDates, PlannedEmploymentPayload, RehireCancelPreview, RehirePayload } from "@/models/user/Employment";
import type { PositionHistory } from "@/models/user/PositionHistory";

export class HrisApiEmploymentsClient {
  private readonly USERS_PATH = "/users";

  /** A person's earlier employments, newest first. */
  public async listByUserId(userId: string): Promise<Employment[]> {
    return hrisApiClient.get<Employment[]>(`${this.USERS_PATH}/${userId}/employments`);
  }

  public async current(userId: string): Promise<CurrentEmployment> {
    return hrisApiClient.get<CurrentEmployment>(`${this.USERS_PATH}/${userId}/employment`);
  }

  public async positionHistory(userId: string): Promise<PositionHistory> {
    return hrisApiClient.get<PositionHistory>(`${this.USERS_PATH}/${userId}/position-history`);
  }

  public async add(userId: string, payload: EmploymentPayload): Promise<CurrentEmployment> {
    return hrisApiClient.post<CurrentEmployment>(`${this.USERS_PATH}/${userId}/employments`, { ...payload });
  }

  public async updatePlanned(userId: string, payload: PlannedEmploymentPayload): Promise<CurrentEmployment> {
    return hrisApiClient.patch<CurrentEmployment>(`${this.USERS_PATH}/${userId}/employments/planned`, { ...payload });
  }

  public async removePlanned(userId: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.USERS_PATH}/${userId}/employments/planned/delete`, {});
  }

  public async rehire(userId: string, payload: RehirePayload): Promise<void> {
    await hrisApiClient.post<void>(`${this.USERS_PATH}/${userId}/rehire`, { ...payload });
  }

  public async earlierService(userId: string): Promise<EarlierService> {
    return hrisApiClient.get<EarlierService>(`${this.USERS_PATH}/${userId}/rehire/earlier-service`);
  }

  public async cancelRehirePreview(userId: string): Promise<RehireCancelPreview> {
    return hrisApiClient.get<RehireCancelPreview>(`${this.USERS_PATH}/${userId}/rehire/cancel-preview`);
  }

  /** The time off filed for days before a start date, dates only. */
  public async leaveBefore(userId: string, startDate: string): Promise<LeaveDates[]> {
    return hrisApiClient.get<LeaveDates[]>(
      `${this.USERS_PATH}/${userId}/employment/leave-before?startDate=${encodeURIComponent(startDate)}`,
    );
  }

  public async cancelRehire(userId: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.USERS_PATH}/${userId}/rehire/cancel`);
  }
}

export const hrisApiEmploymentsClient = new HrisApiEmploymentsClient();
