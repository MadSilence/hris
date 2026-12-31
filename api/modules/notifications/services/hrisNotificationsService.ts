import { hrisApiNotificationsClient } from "@/api/modules/notifications/clients";
import type {
  InboxDay,
  InboxList,
  Notification,
  NotificationChannel,
  NotificationPage,
  NotificationPreference,
  WaitingOnMe,
} from "@/models/notifications";

export class HrisNotificationsService {
  public async list(list: InboxList, cursor: string | null = null): Promise<NotificationPage> {
    return hrisApiNotificationsClient.list(list, cursor);
  }

  public async one(id: string): Promise<Notification> {
    return hrisApiNotificationsClient.one(id);
  }

  public async clear(ids: string[]): Promise<void> {
    return hrisApiNotificationsClient.clear(ids);
  }

  public async clearDay(day: Pick<InboxDay, "from" | "to">): Promise<string[]> {
    return hrisApiNotificationsClient.clearDay(day);
  }

  public async moveBack(ids: string[]): Promise<void> {
    return hrisApiNotificationsClient.moveBack(ids);
  }

  public async waitingCount(): Promise<number> {
    return hrisApiNotificationsClient.waitingCount();
  }

  public async deleteTestItems(automationId: string | null): Promise<void> {
    return hrisApiNotificationsClient.deleteTestItems(automationId);
  }

  public async waitingOnMe(): Promise<WaitingOnMe> {
    return hrisApiNotificationsClient.waitingOnMe();
  }

  public async listPreferences(): Promise<NotificationPreference[]> {
    return hrisApiNotificationsClient.listPreferences();
  }

  public async setPreference(category: string, enabled: boolean, channel: NotificationChannel = "IN_APP"): Promise<void> {
    return hrisApiNotificationsClient.setPreference(category, enabled, channel);
  }
}

export const hrisNotificationsService = new HrisNotificationsService();
