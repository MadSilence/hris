export enum CalendarFeedKind {
  Calendar = "CALENDAR",
  User = "USER",
}

export type CalendarFeedDTO = {
  id: string;
  kind: CalendarFeedKind;
  calendarId: string | null;
  /**
   * Relative to the API host; the absolute URL is assembled where it is shown. Only the hash of the secret is kept,
   * so this is filled only in the answer that made the link and null everywhere else.
   */
  path: string | null;
  createdAt: string | null;
  lastUsedAt: string | null;
};
