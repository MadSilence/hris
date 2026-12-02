"use client";

import { Suspense } from "react";
import { PageGate } from "@/components/auth/PageGate";
import { CompanyCalendarBoardContainer } from "@/components/modules/calendar/components/CompanyCalendarBoardContainer/CompanyCalendarBoardContainer";

/** The company calendar (`hris/design/screens/company-calendar`). Its state is its address, read inside a Suspense. */
export default function CalendarPage() {
  return (
    <PageGate resource="PEOPLE.CALENDAR" action="VIEW">
      {/* Exactly the area inside the page's padding: the board bleeds through the bottom padding to the window's edge. */}
      <div className="flex h-(--page-fill-height) flex-col">
        <Suspense fallback={null}>
          <CompanyCalendarBoardContainer />
        </Suspense>
      </div>
    </PageGate>
  );
}
