import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { DeleteLeaversResult, DueList, RetentionSettings } from "@/models/leaverRetention";

export class HrisApiLeaverRetentionClient {
  private readonly BASE_PATH = "/leaver-retention";

  public async settings(): Promise<RetentionSettings> {
    return hrisApiClient.get<RetentionSettings>(this.BASE_PATH);
  }

  public async setYears(years: number): Promise<RetentionSettings> {
    return hrisApiClient.put<RetentionSettings>(this.BASE_PATH, { years });
  }

  public async due(): Promise<DueList> {
    return hrisApiClient.get<DueList>(`${this.BASE_PATH}/due`);
  }

  public async keepOneMoreYear(userId: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/due/${userId}/keep`);
  }

  public async delete(userIds: string[]): Promise<DeleteLeaversResult> {
    return hrisApiClient.post<DeleteLeaversResult>(`${this.BASE_PATH}/due/delete`, { userIds });
  }
}

export const hrisApiLeaverRetentionClient = new HrisApiLeaverRetentionClient();
