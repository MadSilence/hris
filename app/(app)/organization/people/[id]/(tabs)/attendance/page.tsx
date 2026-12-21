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
      <div className="w-full pb-2">
        <PersonAttendanceTab userId={userId} initialDay={day} openLog={openLog}/>
      </div>
    </ProfileCapabilityGate>
  );
}
