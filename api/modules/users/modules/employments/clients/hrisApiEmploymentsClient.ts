import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { Employment, RehirePayload } from "@/models/user/Employment";

export class HrisApiEmploymentsClient {
  private readonly USERS_PATH = "/users";

  /** A person's earlier employments, newest first. */
  public async listByUserId(userId: string): Promise<Employment[]> {
    return hrisApiClient.get<Employment[]>(`${this.USERS_PATH}/${userId}/employments`);
  }

  public async rehire(userId: string, payload: RehirePayload): Promise<void> {
    await hrisApiClient.post<void>(`${this.USERS_PATH}/${userId}/rehire`, { ...payload });
  }
}

export const hrisApiEmploymentsClient = new HrisApiEmploymentsClient();
