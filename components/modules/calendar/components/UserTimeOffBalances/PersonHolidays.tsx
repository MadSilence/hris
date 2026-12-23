"use client";

import { FC, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Building06Icon } from "@hugeicons/core-free-icons";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useUserPublicHolidays } from "@/components/modules/calendar/hooks/useUserPublicHolidays";
import { expandSpanToDays, nonWorkingDayTest } from "@/components/modules/calendar/lib/dateRange";
import { CalendarMark } from "@/components/modules/publicHolidays/CalendarMark";
import { usePersonHolidayCalendar } from "@/components/modules/publicHolidays/data";
import { HolidayYear, YearStepper } from "@/components/modules/publicHolidays/HolidayYear";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import { PublicHolidayDayPart } from "@/api/modules/publicHolidays/holidays/dto";
import { isoToDate } from "@/lib/date";
import type { CalendarRef } from "@/models/publicHolidays/holidayCalendars";

const WEEKDAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];

/** Whose holidays the month above is tinted with; pressing it opens the person's whole year. */
export const PersonHolidays: FC<{ userId: string }> = ({ userId }) => {
  const t = useTranslations("holidays.person");
  const { data } = usePersonHolidayCalendar(userId);
  const [open, setOpen] = useState(false);
  // The line keeps its place while it loads, so the month above does not jump.
  if (!data) return <div className="mt-4 h-[18px] shrink-0" />;

  const { calendar } = data;
  const label = calendar ? t("holidaysOf", { calendar: calendar.name }) : t("companyDaysOff");
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group mt-4 ml-2.5 inline-flex w-fit shrink-0 items-center gap-2 rounded-control text-left text-label font-normal text-secondary hover:text-accent-text"
      >
        <span aria-hidden className="size-3.5 shrink-0 rounded-glyph border border-accent/20 bg-accent/9" />
        {calendar ? (
          <CalendarMark calendar={calendar} size={16} />
        ) : (
          <Icon icon={Building06Icon} size="sm" className="shrink-0 text-tertiary" />
        )}
        <span className="group-hover:underline">{label}</span>
      </button>
      {open && <HolidaysWindow userId={userId} calendar={calendar} title={label} onClose={() => setOpen(false)} />}
    </>
  );
};

const HolidaysWindow: FC<{ userId: string; calendar: CalendarRef | null; title: string; onClose: () => void }> = ({
  userId, calendar, title, onClose,
}) => {
  const t = useTranslations("holidays.person");
  const { company } = useCompanyData();
  const [year, setYear] = useState(() => new Date().getFullYear());
  const holidays = useUserPublicHolidays({ userId, year });

  const workingDays = company?.workingDays;
  const daysOffWeek = useMemo(
    () => (workingDays?.length ? WEEKDAYS.filter((day) => !workingDays.includes(day)) : undefined),
    [workingDays],
  );
  const days = useMemo(
    () =>
      (holidays.data ?? []).map((h) => ({
        id: h.id,
        name: h.name,
        from: h.holidayDate,
        to: h.endDate,
        half: h.dayPart !== PublicHolidayDayPart.FullDay,
        companyDay: h.companyDay,
        ...(h.nominalDate && { movedFrom: h.nominalDate }),
      })),
    [holidays.data],
  );
  // With a calendar the count is of its holidays; a company day off is not one of them.
  const counted = calendar ? days.filter((day) => !day.companyDay) : days;
  const isOff = nonWorkingDayTest(workingDays);
  const count = {
    count: counted.length,
    working: counted.filter((day) => expandSpanToDays(day.from, day.to).some((iso) => !isOff(isoToDate(iso)))).length,
  };

  return (
    <Dialog open onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent className="flex max-h-[calc(100vh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-[1000px]">
        <div className="flex shrink-0 flex-col gap-4 border-b border-divider px-[34px] pt-6.5 pb-4">
          <DialogTitle className="flex items-center gap-3 pr-8 text-section-title">
            {calendar ? (
              <CalendarMark calendar={calendar} size={24} />
            ) : (
              <Icon icon={Building06Icon} className="shrink-0 text-tertiary" />
            )}
            <span className="min-w-0 [overflow-wrap:anywhere]">{title}</span>
          </DialogTitle>
          <div className="-ml-2 flex flex-wrap items-center gap-x-8 gap-y-2">
            <YearStepper year={year} onChange={setYear} />
            <DialogDescription className="text-body text-secondary">
              {holidays.data && !holidays.isPlaceholderData ? t(calendar ? "holidayCount" : "dayOffCount", count) : null}
            </DialogDescription>
          </div>
        </div>
        <div className="@container/page min-h-0 overflow-y-auto">
          {holidays.error ? (
            <div className="grid min-h-80 place-items-center">
              <ErrorState error={holidays.error} onRetry={() => void holidays.refetch()} />
            </div>
          ) : holidays.data ? (
            <HolidayYear year={year} days={days} daysOffWeek={daysOffWeek} />
          ) : (
            <Skeleton className="m-8 h-96" />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
