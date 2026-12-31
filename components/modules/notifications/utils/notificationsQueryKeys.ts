import type { InboxList } from "@/models/notifications";

export const NOTIFICATIONS_QUERY_KEY = "notifications";

/** The updates or History — under the notifications prefix, so invalidating that refetches both. */
export const getNotificationPagesQueryKey = (list: InboxList) => [NOTIFICATIONS_QUERY_KEY, "list", list] as const;

export const getNotificationPreferencesQueryKey = () => [NOTIFICATIONS_QUERY_KEY, "preferences"] as const;

/** What waits on the reader (`/me/actions`) — under the notifications prefix, so answering an inbox line refreshes it. */
export const getWaitingOnMeQueryKey = () => [NOTIFICATIONS_QUERY_KEY, "waiting"] as const;

export const getWaitingCountQueryKey = () => [NOTIFICATIONS_QUERY_KEY, "waiting-count"] as const;
