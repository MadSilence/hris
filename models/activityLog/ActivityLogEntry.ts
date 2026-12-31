/** One row of the company's journal, as the Logs page reads it. */
export type ActivityLogEntry = {
  id: string;
  createdAt: string;
  module: string | null;
  action: string;
  /** What the action says to a person — "Changed a person's manager", not `USER_MANAGER_CHANGED`. */
  actionLabel: string;
  /** The whole act in one sentence, where the label alone would hide what matters. */
  summary?: string | null;
  verb: string | null;
  /** Null for a background process, and for a person no longer in the company: `actorName` is kept on the row. */
  actorUserId: string | null;
  actorName: string | null;
  /** The actor's photo as it is today; null without one. Never kept on the row. */
  actorAvatarUrl?: string | null;
  actorRole: string | null;
  actorType: string | null;
  /** The background process that applied a decision somebody else made. */
  source: string | null;
  /** The door the actor came through: `mcp` for an outside AI client, null for the app itself. */
  via?: string | null;
  impersonatedBy: string | null;
  impersonatedByName?: string | null;
  objectType: string | null;
  objectId: string | null;
  objectName: string | null;
  targetUserId: string | null;
  targetUserName: string | null;
  targetAvatarUrl?: string | null;
  /** Everybody it was about, when that was several people at once and no one target. */
  targetPeople?: ActivityLogPerson[];
  ipAddress: string | null;
  userAgent: string | null;
  traceId: string | null;
  metadata: Record<string, unknown> | null;
  /** What the row says changed, in one shape whichever way it was written. */
  changes?: ActivityLogChange[];
  /**
   * What the row names by id — an office, a policy, a manager — by its name today, or by the name the row
   * kept when it was written once it is gone (`gone`). Absent on older answers.
   */
  mentions?: ActivityLogMention[];
};

/** A person of a line about several; without an id and a name once they are no longer in the company. */
export type ActivityLogPerson = {
  id: string | null;
  name: string | null;
  avatarUrl: string | null;
};

export type ActivityLogChange = {
  field: string;
  before: string | null;
  after: string | null;
};

export type ActivityLogMention = {
  key: string;
  id: string;
  name: string | null;
  gone: boolean;
};

export type ActivityLogPage = {
  items: ActivityLogEntry[];
  /** Null on the last page. There is deliberately no total — see the backend read service. */
  nextCursor: string | null;
};

/** What the log is asked by, in the names the server reads. */
export const ACTIVITY_LOG_FILTERS = [
  "from",
  "to",
  "module",
  "verb",
  "action",
  "actorUserId",
  "actorType",
  "objectType",
  "targetUserId",
  "search",
  "via",
  /** "true" leaves out ordinary logins, logouts and extended sessions; refused logins always show. */
  "withoutLogins",
] as const;

export type ActivityLogFilters = Partial<Record<(typeof ACTIVITY_LOG_FILTERS)[number], string>>;

/** The filters a query string carries; whatever else is in it is left behind. */
export const activityLogFiltersIn = (params: { get: (key: string) => string | null }): ActivityLogFilters =>
  Object.fromEntries(ACTIVITY_LOG_FILTERS.flatMap((key) => (params.get(key) ? [[key, params.get(key)]] : [])));

/** The filters as a query string's parameters, nothing empty among them. */
export const activityLogParams = (filters: ActivityLogFilters): URLSearchParams =>
  new URLSearchParams(ACTIVITY_LOG_FILTERS.flatMap((key) => (filters[key] ? [[key, filters[key]]] : [])));
