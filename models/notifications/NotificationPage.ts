import type { Notification } from "./Notification";

export type InboxDayKey = "TODAY" | "YESTERDAY" | "WEEK" | "EARLIER";

/** A day of the inbox as the server cut it, in the reader's time zone; `count` is of the whole day, null in History. */
export type InboxDay = { key: InboxDayKey; from: string; to: string; count: number | null };

/** One page, newest first; `nextCursor` is the last line's id, null on the last page. */
export type NotificationPage = { items: Notification[]; nextCursor: string | null; days: InboxDay[] };

/** The updates, or what was cleared and answered. */
export type InboxList = "updates" | "history";
