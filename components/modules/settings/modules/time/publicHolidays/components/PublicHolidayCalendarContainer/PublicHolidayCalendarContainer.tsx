"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { PublicHolidayCalendarDetailsComponent } from "../PublicHolidayCalendarDetailsComponent";
import { PublicHolidayCalendarDetailsSkeleton } from "../PublicHolidayCalendarDetailsSkeleton";
import { usePublicHolidayCalendar } from "../../hooks/usePublicHolidayCalendar";
import { usePublicHolidays } from "../../hooks/usePublicHolidays";
import { ErrorState } from "@/components/feedback/ErrorState";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ForbiddenError } from "@/components/clients/exceptions";
import type { PublicHolidayCalendar } from "@/models/publicHolidays/calendar";

/** A year that has days: a calendar filled only for next year would otherwise open empty on this one and look broken. */
const defaultYear = (calendar: PublicHolidayCalendar): number => {
  const currentYear = new Date().getFullYear();
  return calendar.years.length > 0 && !calendar.years.includes(currentYear) ? calendar.years[0] : currentYear;
};

export default function PublicHolidayCalendarContainer() {
  const t = useTranslations("timeOff");
  const params = useParams();
  const calendarId = params.id as string;

  const [picked, setPicked] = useState<number | null>(null);

  const {
    data: calendar,
    isLoading: isCalendarLoading,
    error: calendarError,
  } = usePublicHolidayCalendar({ calendarId });

  const year = picked ?? (calendar ? defaultYear(calendar) : new Date().getFullYear());

  const {
    data: holidays,
    isLoading: isHolidaysLoading,
    error: holidaysError,
  } = usePublicHolidays({ calendarId, year, enabled: Boolean(calendar) });

  // Rendered here, not thrown: `error.tsx` loses the coded message across the RSC boundary and
  // replaces the whole page. A failure stays in the region that failed.
  const failure = calendarError ?? holidaysError;
  if (failure instanceof ForbiddenError) return <AccessDenied compact/>;
  if (failure) return <ErrorState error={failure} title={t("publicHolidays.loadFailed")}/>;

  if (isCalendarLoading || !calendar) {
    return <PublicHolidayCalendarDetailsSkeleton />;
  }

  return (
    <PublicHolidayCalendarDetailsComponent
      calendar={calendar}
      holidays={holidays ?? []}
      year={year}
      onYearChange={setPicked}
      isHolidaysLoading={isHolidaysLoading}
    />
  );
}
