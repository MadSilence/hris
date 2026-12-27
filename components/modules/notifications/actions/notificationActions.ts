"use server";

import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import { hrisNotificationsService } from "@/api/modules/notifications/services";
import type { NotificationChannel } from "@/models/notifications";

export async function markNotificationReadAction(id: string): Promise<ActionResult> {
  return runAction("markNotificationReadAction", () => hrisNotificationsService.markRead(id));
}

export async function markAllNotificationsReadAction(): Promise<ActionResult> {
  return runAction("markAllNotificationsReadAction", () => hrisNotificationsService.markAllRead());
}

export async function markAllNotificationsSeenAction(): Promise<ActionResult> {
  return runAction("markAllNotificationsSeenAction", () => hrisNotificationsService.markAllSeen());
}

export async function setNotificationStarredAction(id: string, starred: boolean): Promise<ActionResult> {
  return runAction("setNotificationStarredAction", () => hrisNotificationsService.setStarred(id, starred));
}

export async function deleteNotificationAction(id: string): Promise<ActionResult> {
  return runAction("deleteNotificationAction", () => hrisNotificationsService.remove(id));
}

/** Undo of a delete (a reversal: the delete tells nobody, so it is sent at once and this puts it back). */
export async function restoreNotificationAction(id: string): Promise<ActionResult> {
  return runAction("restoreNotificationAction", () => hrisNotificationsService.restore(id));
}

export async function setNotificationPreferenceAction(
  category: string,
  enabled: boolean,
  channel: NotificationChannel = "IN_APP",
): Promise<ActionResult> {
  return runAction("setNotificationPreferenceAction", () =>
    hrisNotificationsService.setPreference(category, enabled, channel),
  );
}
