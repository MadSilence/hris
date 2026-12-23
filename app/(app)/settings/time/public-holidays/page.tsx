"use client";

import { PageGate } from "@/components/auth/PageGate";
import { HolidaysPage } from "@/components/modules/publicHolidays/HolidaysPage";

export default function PublicHolidaysPage() {
  return (
    <PageGate resource="ORG.PUBLIC_HOLIDAY_CALENDAR" action="EDIT">
      <HolidaysPage/>
    </PageGate>
  );
}
