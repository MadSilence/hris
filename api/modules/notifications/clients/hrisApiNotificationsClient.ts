import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type {
  NotificationDTO,
  NotificationPageDTO,
  NotificationPreferenceDTO,
} from "@/api/modules/notifications/dto";
import { notificationMapper } from "@/api/modules/notifications/mappers";
import type {
  InboxDay,
  InboxList,
  Notification,
  NotificationChannel,
  NotificationPage,
  NotificationPreference,
  WaitingOnMe,
} from "@/models/notifications";

export class HrisApiNotificationsClient {
  private readonly PATH = "/notifications";

  /** One page of the updates, or of History. */
  public async list(list: InboxList, cursor: string | null = null): Promise<NotificationPage> {
    const path = list === "history" ? `${this.PATH}/history` : this.PATH;
    const dto = await hrisApiClient.get<NotificationPageDTO>(cursor ? `${path}?${new URLSearchParams({ cursor })}` : path);
    return { ...dto, items: notificationMapper.mapNotificationDTOs(dto.items) };
  }

  public async one(id: string): Promise<Notification> {
    return notificationMapper.mapNotificationDTO(await hrisApiClient.get<NotificationDTO>(`${this.PATH}/${id}`));
  }

  public async clear(ids: string[]): Promise<void> {
    await hrisApiClient.post<void>(`${this.PATH}/clear`, { ids });
  }

  /** Clears one day as the page named it; answers with what it held, for Undo. */
  public async clearDay(day: Pick<InboxDay, "from" | "to">): Promise<string[]> {
    const { ids } = await hrisApiClient.post<{ ids: string[] }>(`${this.PATH}/clear-day`, { from: day.from, to: day.to });
    return ids;
  }

  public async moveBack(ids: string[]): Promise<void> {
    await hrisApiClient.post<void>(`${this.PATH}/move-back`, { ids });
  }

  public async listPreferences(): Promise<NotificationPreference[]> {
    const dtos = await hrisApiClient.get<NotificationPreferenceDTO[]>(`${this.PATH}/preferences`);
    return notificationMapper.mapPreferenceDTOs(dtos);
  }

  public async setPreference(category: string, enabled: boolean, channel: NotificationChannel = "IN_APP"): Promise<void> {
    await hrisApiClient.put<void>(`${this.PATH}/preferences/${category}/${channel}`, { enabled });
  }

  /** What waits on the caller — one list for the inbox, Home and a profile. Lives at `/me/actions`. */
  public async waitingOnMe(): Promise<WaitingOnMe> {
    return hrisApiClient.get<WaitingOnMe>("/me/actions");
  }

  public async waitingCount(): Promise<number> {
    return (await hrisApiClient.get<{ count: number }>("/me/actions/count")).count;
  }

  /** The caller's own test items of one flow; null for a flow not saved yet. */
  public async deleteTestItems(automationId: string | null): Promise<void> {
    await hrisApiClient.delete<void>(automationId ? `/me/test-items?${new URLSearchParams({ automationId })}` : "/me/test-items");
  }
}

export const hrisApiNotificationsClient = new HrisApiNotificationsClient();
