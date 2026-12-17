import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { CurrentEmployment, Employment, EmploymentPayload, RehirePayload } from "@/models/user/Employment";

export class HrisApiEmploymentsClient {
  private readonly USERS_PATH = "/users";

  /** A person's earlier employments, newest first. */
  public async listByUserId(userId: string): Promise<Employment[]> {
    return hrisApiClient.get<Employment[]>(`${this.USERS_PATH}/${userId}/employments`);
  }

  public async current(userId: string): Promise<CurrentEmployment> {
    return hrisApiClient.get<CurrentEmployment>(`${this.USERS_PATH}/${userId}/employment`);
  }

  public async add(userId: string, payload: EmploymentPayload): Promise<CurrentEmployment> {
    return hrisApiClient.post<CurrentEmployment>(`${this.USERS_PATH}/${userId}/employments`, { ...payload });
  }

  public async updatePlanned(userId: string, payload: EmploymentPayload): Promise<CurrentEmployment> {
    return hrisApiClient.patch<CurrentEmployment>(`${this.USERS_PATH}/${userId}/employments/planned`, { ...payload });
  }

  public async removePlanned(userId: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.USERS_PATH}/${userId}/employments/planned/delete`, {});
  }

  public async rehire(userId: string, payload: RehirePayload): Promise<void> {
    await hrisApiClient.post<void>(`${this.USERS_PATH}/${userId}/rehire`, { ...payload });
  }
}

export const hrisApiEmploymentsClient = new HrisApiEmploymentsClient();
