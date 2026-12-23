"use client";

import { useParams } from "next/navigation";
import { PageGate } from "@/components/auth/PageGate";
import { CalendarPage } from "@/components/modules/publicHolidays/CalendarPage";

export default function PublicHolidayCalendarPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <PageGate resource="ORG.PUBLIC_HOLIDAY_CALENDAR" action="EDIT">
      <CalendarPage key={id} calendarId={id} />
    </PageGate>
  );
}
