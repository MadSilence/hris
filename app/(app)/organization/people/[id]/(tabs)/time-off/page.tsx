"use client";

import { useParams } from "next/navigation";
import { UserTimeOffCalendar } from "@/components/modules/calendar/components/UserTimeOffBalances/UserTimeOffCalendar";
import {
  ProfileCapabilityGate,
} from "@/components/modules/organization/modules/profile/components/ProfileCapabilityGate";

export default function TimeOffPage() {
  const params = useParams();
  const userId = params.id as string;

  return (
    <ProfileCapabilityGate userId={userId} resource="PEOPLE.TIME_OFF">
      {/* The profile shell clips. On a narrow window the tab scrolls here; on a wide one it is one working view that
          fits the window, 40 above its bottom — only its inner parts scroll. */}
      <div className="h-full w-full overflow-y-auto pb-2 lg:overflow-hidden panel-open:max-[1400px]:overflow-y-auto!">
        <UserTimeOffCalendar userId={userId}/>
      </div>
    </ProfileCapabilityGate>
  );
}
