"use client";

import { useParams, useSearchParams } from "next/navigation";
import { PersonAttendanceTab } from "@/components/modules/attendance/profile";
import {
  ProfileCapabilityGate,
} from "@/components/modules/organization/modules/profile/components/ProfileCapabilityGate";

export default function AttendanceTabPage() {
  const params = useParams();
  const userId = params.id as string;
  const search = useSearchParams();
  const day = search.get("day") ?? undefined;
  const openLog = search.get("log") === "1";

  return (
    <ProfileCapabilityGate userId={userId} resource="PEOPLE.ATTENDANCE">
      {/* The tab scrolls here rather than on the page, which the profile shell clips. */}
      <div className="h-full w-full overflow-y-auto pb-2">
        <PersonAttendanceTab userId={userId} initialDay={day} openLog={openLog}/>
      </div>
    </ProfileCapabilityGate>
  );
}
