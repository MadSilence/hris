import { formatDisplayRange } from "@/lib/date";
import type { Notification } from "@/models/notifications";
import type { NotificationsTranslator } from "./notificationPresenter";

/**
 * One change, as the backend projects it (`PublicHolidayDriftImpactService`). On a conflict the
 * `previous…` fields are the company's day as it stands and the others what the provider says now.
 */
export type DriftChange = {
  kind: "ADDED" | "CHANGED" | "MOVED" | "REMOVED";
  name: string | null;
  previousName: string | null;
  start: string | null;
  end: string | null;
  previousStart: string | null;
  previousEnd: string | null;
  conflict?: boolean;
};

export const span = (start: string | null, end: string | null, language?: string) =>
  formatDisplayRange(start, end, { style: "medium", hideYear: true, language });

/**
 * A conflict is the same drift asking another question: the provider changed days the company overrode. Either the
 * notification's params or the drift's details can say so, and the card's title and its buttons must agree.
 */
export const isConflictDrift = (notification: Notification): boolean =>
  notification.params?.conflict === true ||
  notification.params?.conflict === "true" ||
  notification.source?.details?.kind === "CONFLICT";

/** The calendar a drift is about, read one way by the card's link and by its answers. */
export const driftCalendarId = (notification: Notification): string | null => {
  const fromParams = notification.params?.calendarId;
  if (typeof fromParams === "string" && fromParams) return fromParams;
  return notification.targetType === "PUBLIC_HOLIDAY_CALENDAR" ? notification.targetId : null;
};

/** One line per change, in words a calendar manager would use. */
export const describeDriftChange = (change: DriftChange, t: NotificationsTranslator, language?: string): string => {
  switch (change.kind) {
    case "ADDED":
      return t("drift.change.added", { name: change.name ?? "", span: span(change.start, change.end, language) });
    case "REMOVED":
      return t("drift.change.removed", {
        name: change.name ?? change.previousName ?? "",
        span: span(change.previousStart, change.previousEnd, language),
      });
    case "MOVED":
      return t("drift.change.moved", {
        name: change.name ?? "",
        from: span(change.previousStart, change.previousEnd, language),
        to: span(change.start, change.end, language),
      });
    case "CHANGED": {
      const renamed = change.previousName && change.name && change.previousName !== change.name;
      const redated = change.previousStart !== change.start || change.previousEnd !== change.end;
      if (renamed && !redated) return t("drift.change.renamed", { previous: change.previousName ?? "", name: change.name ?? "" });
      return t("drift.change.changed", {
        name: change.name ?? "",
        from: span(change.previousStart, change.previousEnd, language),
        to: span(change.start, change.end, language),
      });
    }
    default:
      return change.name ?? "";
  }
};
