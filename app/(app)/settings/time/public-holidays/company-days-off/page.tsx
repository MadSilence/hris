"use client";

import { PageGate } from "@/components/auth/PageGate";
import { CompanyDaysOffPage } from "@/components/modules/publicHolidays/CompanyDaysOff";

export default function CompanyDaysOffSettingsPage() {
  return (
    <PageGate resource="ORG.PUBLIC_HOLIDAY_CALENDAR" action="EDIT">
      <CompanyDaysOffPage/>
    </PageGate>
  );
}
