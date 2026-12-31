import { internalApiClient } from "@/components/clients/apiClient";
import type { InboxList, NotificationPage, NotificationPreference } from "@/models/notifications";

export class NotificationsService {
  public async list(list: InboxList, cursor: string | null): Promise<NotificationPage> {
    const path = list === "history" ? "/notifications/history" : "/notifications";
    return internalApiClient.get<NotificationPage>(cursor ? `${path}?${new URLSearchParams({ cursor })}` : path);
  }

  public async listPreferences(): Promise<NotificationPreference[]> {
    return internalApiClient.get<NotificationPreference[]>("/notifications/preferences");
  }
}

export const notificationsService = new NotificationsService();
