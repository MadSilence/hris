import type { ActivityLogEntry, ActivityLogFilters } from "@/models/activityLog";

/** What people do every day, by the server's codes. Hidden by it until asked for; a refused login never is. */
const ACTIONS = ["LOGIN_SUCCEEDED", "LOGOUT", "SESSION_REFRESHED"];
const KINDS = ["SIGNED_IN", "SIGNED_OUT"];

/** An everyday login line; one by somebody acting as another person is not. */
export const isOrdinaryLogin = (row: Pick<ActivityLogEntry, "action" | "impersonatedBy">): boolean =>
  ACTIONS.includes(row.action) && !row.impersonatedBy;

/** The filters ask for logins themselves, so the server hides none. */
export const asksForLogins = ({ action, verb }: ActivityLogFilters): boolean =>
  ACTIONS.includes(action ?? "") || KINDS.includes(verb ?? "");
