"use client";

import { useParams } from "next/navigation";
import { ProfileTasksTab } from "@/components/modules/tasks";

/**
 * The profile's Tasks tab (hris/design/screens/profile-tasks). Shown to whoever may see the person's processes and to
 * the person themself (`ProfileTabsNav`); what each of them sees is the server's answer.
 */
export default function TasksTabPage() {
  const params = useParams();
  const userId = params.id as string;
  return (
    // The tab scrolls here rather than on the page, which the profile shell clips.
    <div className="h-full w-full overflow-y-auto">
      <ProfileTasksTab userId={userId} />
    </div>
  );
}
