import { redirect } from "next/navigation";
import { hrisNotificationsService } from "@/api/modules/notifications/services";
import { destinationOf } from "@/components/modules/notifications/components/notificationDestinations";
import type { Notification } from "@/models/notifications";

type Props = { params: Promise<{ id: string }> };

/**
 * Where an email's button lands: the inbox's own destination, so there is one map of destinations and not a second
 * one in the backend. A notification that is gone, or not this reader's, lands in the inbox.
 */
export const dynamic = "force-dynamic";
export default async function OpenNotificationPage({ params }: Props) {
  const { id } = await params;
  let notification: Notification | null = null;
  try {
    notification = await hrisNotificationsService.one(id);
  } catch {
    notification = null;
  }
  if (!notification) redirect("/inbox");
  redirect(destinationOf(notification) ?? "/inbox");
}
