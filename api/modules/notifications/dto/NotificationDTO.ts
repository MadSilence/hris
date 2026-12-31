import type { InboxDay, NotificationOutcome } from "@/models/notifications";

export interface NotificationDTO {
  id: string;
  type: string;
  category: string;
  params: Record<string, unknown>;
  targetType: string | null;
  targetId: string | null;
  sourceType: string | null;
  sourceId: string | null;
  createdAt: string;
  outcome: NotificationOutcome | null;
}

export interface NotificationPageDTO {
  items: NotificationDTO[];
  nextCursor: string | null;
  days: InboxDay[];
}
