"use client";

import { useCallback } from "react";
import { useParams } from "next/navigation";
import { useUrlState } from "@/components/utils/useUrlState/useUrlState";
import { PersonAttendanceTab } from "@/components/modules/attendance/profile";
import {
  ProfileCapabilityGate,
} from "@/components/modules/organization/modules/profile/components/ProfileCapabilityGate";

export default function AttendanceTabPage() {
  const params = useParams();
  const userId = params.id as string;
  const { params: search, setParams } = useUrlState();
  const day = search.get("day") ?? undefined;
  const openLog = search.get("log") === "1";

  const logOpened = useCallback(() => setParams({ log: null }), [setParams]);

  return (
    <ProfileCapabilityGate userId={userId} resource="PEOPLE.ATTENDANCE">
      <div className="w-full pb-2">
        <PersonAttendanceTab userId={userId} initialDay={day} openLog={openLog} onLogOpened={logOpened}/>
      </div>
    </ProfileCapabilityGate>
  );
}
