import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { CompanyScheduledChange, ScheduledChange } from "@/models/user/ScheduledChange";

export class HrisApiUserScheduledChangesClient {
  private readonly USERS_PATH = "/users";

  /** The person's pending changes the caller may act on — empty for a reader who may only view. */
  public async listByUserId(userId: string): Promise<ScheduledChange[]> {
    return hrisApiClient.get<ScheduledChange[]>(`${this.USERS_PATH}/${userId}/scheduled-changes`);
  }

  /** Everybody's changes taking effect in the window, each person read as their profile reads them. */
  public async listCompany(from: string, to: string): Promise<CompanyScheduledChange[]> {
    return hrisApiClient.get<CompanyScheduledChange[]>(`/scheduled-changes?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
  }

  public async cancel(userId: string, changeId: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.USERS_PATH}/${userId}/scheduled-changes/${changeId}/cancel`);
  }

  public async reschedule(userId: string, changeId: string, date: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.USERS_PATH}/${userId}/scheduled-changes/${changeId}/reschedule`, { date });
  }
}

export const hrisApiUserScheduledChangesClient = new HrisApiUserScheduledChangesClient();
