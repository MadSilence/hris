import type { Notification } from "@/models/notifications";

/** What an update from the inbox said about this calendar. */
export type HolidayChange = { added: number; moved: number; removed: number; fewer: number; marked: string[]; on: string };

/** The change a notification tells of, when it is about this calendar. */
export const holidayChangeOf = (n: Notification, calendarId: string): HolidayChange | null => {
  const p = n.params ?? {};
  if (n.type !== "PUBLIC_HOLIDAYS_CHANGED" || p.calendarId !== calendarId) return null;
  const count = (value: unknown) => Number(value) || 0;
  return {
    added: count(p.added),
    moved: count(p.moved),
    removed: count(p.removed),
    fewer: count(p.fewer),
    marked: Array.isArray(p.marked) ? p.marked.map(String) : [],
    on: n.createdAt,
  };
};
