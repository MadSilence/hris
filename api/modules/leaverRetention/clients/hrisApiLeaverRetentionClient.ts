import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { EraseLeaversResult, DueList, RetentionSettings } from "@/models/leaverRetention";

export class HrisApiLeaverRetentionClient {
  private readonly BASE_PATH = "/leaver-retention";

  public async settings(): Promise<RetentionSettings> {
    return hrisApiClient.get<RetentionSettings>(this.BASE_PATH);
  }

  public async setYears(years: number, version: string | null): Promise<RetentionSettings> {
    return hrisApiClient.put<RetentionSettings>(this.BASE_PATH, { years, version });
  }

  public async due(): Promise<DueList> {
    return hrisApiClient.get<DueList>(`${this.BASE_PATH}/due`);
  }

  public async keepOneMoreYear(userId: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/due/${userId}/keep`);
  }

  public async undoKeep(userId: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/due/${userId}/keep/undo`);
  }

  public async erase(userIds: string[]): Promise<EraseLeaversResult> {
    return hrisApiClient.post<EraseLeaversResult>(`${this.BASE_PATH}/due/erase`, { userIds });
  }
}

export const hrisApiLeaverRetentionClient = new HrisApiLeaverRetentionClient();
