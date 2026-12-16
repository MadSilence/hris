import { redirect } from "next/navigation";

/** Templates moved from Settings to the Lifecycle page; an old bookmark lands there. */
export default function LifecycleSettingsPage() {
  redirect("/processes?tab=templates");
}
