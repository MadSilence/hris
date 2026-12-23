"use client";

import { useParams } from "next/navigation";
import { UserTimeOffCalendar } from "@/components/modules/calendar/components/UserTimeOffBalances/UserTimeOffCalendar";
import { NoteRequests } from "@/components/modules/timeOff/NoteRequests";
import {
  ProfileCapabilityGate,
} from "@/components/modules/organization/modules/profile/components/ProfileCapabilityGate";

export default function TimeOffPage() {
  const params = useParams();
  const userId = params.id as string;

  return (
    <ProfileCapabilityGate userId={userId} resource="PEOPLE.TIME_OFF">
      {/* On a narrow page the tab scrolls with the page; on a wide one it is one working view that fits the window,
          40 above its bottom — only its inner parts scroll. */}
      <div data-fills-window className="flex w-full flex-col gap-6 pb-2 @min-[700px]/page:min-h-0 @min-[700px]/page:flex-1">
        <NoteRequests userId={userId} />
        <div className="@min-[700px]/page:min-h-0 @min-[700px]/page:flex-1">
          <UserTimeOffCalendar userId={userId}/>
        </div>
      </div>
    </ProfileCapabilityGate>
  );
}
