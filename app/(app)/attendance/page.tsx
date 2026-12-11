"use client";

import { Suspense } from "react";
import { PageGate } from "@/components/auth/PageGate";
import { AttendanceOverviewContainer } from "@/components/modules/attendance/overview";

/**
 * The company's attendance: people and their logged time over a period. For those who manage
 * attendance — an employee logs their own time on their profile and never sees this page.
 */
export default function AttendancePage() {
  return (
    <PageGate resource="PEOPLE.ATTENDANCE" action="MANAGE">
      <div className="flex h-(--page-fill-height) min-h-0 flex-col gap-6">
        <Suspense fallback={null}>
          <AttendanceOverviewContainer/>
        </Suspense>
      </div>
    </PageGate>
  );
}
