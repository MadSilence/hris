/** How a question ended; null for a line that only told something. */
export type NotificationOutcome = "APPROVED" | "DECLINED" | "SIGNED" | "AGREED" | "DONE" | "CLOSED";

export interface Notification {
  id: string;
  type: string;
  category: string;
  params: Record<string, unknown>;
  targetType: string | null;
  targetId: string | null;
  sourceType: string | null;
  sourceId: string | null;
  createdAt: string;
  /** Said in History only. */
  outcome: NotificationOutcome | null;
}
