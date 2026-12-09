import type { Notification } from "@/models/notifications";

/** The inbox's status filters, in the order they are shown. The URL carries one as `?filter=`. */
export const INBOX_FILTERS = ["all", "unread", "starred", "needs-action"] as const;
export type InboxFilter = (typeof INBOX_FILTERS)[number];

/** The label of each filter, a key of the `notifications` catalogue. */
export const INBOX_FILTER_LABEL_KEYS = {
  all: "inbox.filters.all",
  unread: "inbox.filters.unread",
  starred: "inbox.filters.starred",
  "needs-action": "inbox.filters.needsAction",
} as const satisfies Record<InboxFilter, string>;

/** Where home's *Waiting on You* "See All" leads. */
export const NEEDS_ACTION_INBOX_HREF = "/inbox?filter=needs-action";

/** A `?filter=` value the inbox knows, or `all` for anything else — a stale link must not blank the inbox. */
export const parseInboxFilter = (value: string | null | undefined): InboxFilter =>
  (INBOX_FILTERS as readonly string[]).includes(value ?? "") ? (value as InboxFilter) : "all";

/**
 * A question still waiting for this reader: the backend says per recipient whether its source is open. Read or unread
 * does not matter — opening a question is not answering it.
 */
export const needsAction = (notification: Notification): boolean => notification.source?.open === true;

export const matchesInboxFilter = (notification: Notification, filter: InboxFilter): boolean => {
  switch (filter) {
    case "unread":
      return !notification.read;
    case "starred":
      return notification.starred;
    case "needs-action":
      return needsAction(notification);
    default:
      return true;
  }
};
