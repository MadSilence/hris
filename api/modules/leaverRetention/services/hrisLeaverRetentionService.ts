import { hrisApiLeaverRetentionClient } from "@/api/modules/leaverRetention/clients";
import type { EraseLeaversResult, DueList, RetentionSettings } from "@/models/leaverRetention";

export class HrisLeaverRetentionService {
  public settings(): Promise<RetentionSettings> {
    return hrisApiLeaverRetentionClient.settings();
  }

  public setYears(years: number, version: string | null): Promise<RetentionSettings> {
    return hrisApiLeaverRetentionClient.setYears(years, version);
  }

  public due(): Promise<DueList> {
    return hrisApiLeaverRetentionClient.due();
  }

  public keepOneMoreYear(userId: string): Promise<void> {
    return hrisApiLeaverRetentionClient.keepOneMoreYear(userId);
  }

  public undoKeep(userId: string): Promise<void> {
    return hrisApiLeaverRetentionClient.undoKeep(userId);
  }

  public erase(userIds: string[]): Promise<EraseLeaversResult> {
    return hrisApiLeaverRetentionClient.erase(userIds);
  }
}

export const hrisLeaverRetentionService = new HrisLeaverRetentionService();
