import { hrisApiLeaverRetentionClient } from "@/api/modules/leaverRetention/clients";
import type { DeleteLeaversResult, DueList, RetentionSettings } from "@/models/leaverRetention";

export class HrisLeaverRetentionService {
  public settings(): Promise<RetentionSettings> {
    return hrisApiLeaverRetentionClient.settings();
  }

  public setYears(years: number): Promise<RetentionSettings> {
    return hrisApiLeaverRetentionClient.setYears(years);
  }

  public due(): Promise<DueList> {
    return hrisApiLeaverRetentionClient.due();
  }

  public keepOneMoreYear(userId: string): Promise<void> {
    return hrisApiLeaverRetentionClient.keepOneMoreYear(userId);
  }

  public delete(userIds: string[]): Promise<DeleteLeaversResult> {
    return hrisApiLeaverRetentionClient.delete(userIds);
  }
}

export const hrisLeaverRetentionService = new HrisLeaverRetentionService();
