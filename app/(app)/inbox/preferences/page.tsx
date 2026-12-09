import { redirect } from "next/navigation";

/** Notification categories moved into `/preferences`; a redirect, because the inbox's link was not the only way here. */
export default function NotificationPreferencesPage() {
  redirect("/preferences");
}
