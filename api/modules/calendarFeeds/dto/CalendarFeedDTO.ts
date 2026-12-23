export enum CalendarFeedKind {
  Calendar = "CALENDAR",
  User = "USER",
}

export type CalendarFeedDTO = {
  id: string;
  kind: CalendarFeedKind;
  calendarId: string | null;
  /**
   * Relative to the API host; the absolute URL is assembled where it is shown. It is filled in the
   * answer that made the link, and in every answer to an ask for a holiday calendar's; in a list it is null.
   */
  path: string | null;
  createdAt: string | null;
  lastUsedAt: string | null;
};
