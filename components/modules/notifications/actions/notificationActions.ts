"use server";

import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import { hrisNotificationsService } from "@/api/modules/notifications/services";
import type { InboxDay, NotificationChannel } from "@/models/notifications";

export async function clearNotificationsAction(ids: string[]): Promise<ActionResult> {
  return runAction("clearNotificationsAction", () => hrisNotificationsService.clear(ids));
}

export async function clearInboxDayAction(day: Pick<InboxDay, "from" | "to">): Promise<ActionResult<string[]>> {
  return runAction("clearInboxDayAction", () => hrisNotificationsService.clearDay(day));
}

export async function moveNotificationsBackAction(ids: string[]): Promise<ActionResult> {
  return runAction("moveNotificationsBackAction", () => hrisNotificationsService.moveBack(ids));
}

export async function deleteTestItemsAction(automationId: string | null): Promise<ActionResult> {
  return runAction("deleteTestItemsAction", () => hrisNotificationsService.deleteTestItems(automationId));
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
