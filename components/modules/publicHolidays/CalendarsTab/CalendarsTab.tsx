"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { NoResults } from "@/components/feedback/EmptyState";
import { CalendarMark } from "@/components/modules/publicHolidays/CalendarMark";
import { SettingsSearchRow, SettingsSheet } from "@/components/ui/SettingsSheet";
import { useShortDates } from "@/lib/date";
import type { CompanyDaysOffYear, HolidayCalendar, HolidayWaySettings } from "@/models/publicHolidays/holidayCalendars";
import { CompanyDaysRow } from "./CompanyDaysRow";
import { Chip, ChipText, ListRow, ListRowSkeleton } from "./ListRow";
import { NoCalendars } from "./NoCalendars";
import { Note } from "./Note";
import { useWhoHasIt } from "./useWhoHasIt";

/** A shorter list is read faster than it is searched. */
const SEARCH_FROM = 10;

const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();

export type CalendarsTabProps = {
  /** Missing while they load. */
  calendars?: HolidayCalendar[];
  way?: HolidayWaySettings;
  daysOff?: CompanyDaysOffYear;
};

/** The company's holiday calendars, its own days off first. */
export const CalendarsTab: FC<CalendarsTabProps> = ({ calendars, way, daysOff }) => {
  const t = useTranslations("holidays.calendars");
  const tCommon = useTranslations("common");
  const [query, setQuery] = useState("");

  if (!calendars || !way || !daysOff) {
    return (
      <SettingsSheet className="max-w-[1000px] overflow-hidden">
        <ul role="status" aria-label={tCommon("states.loadingShort")}>
          {[0, 1, 2, 3].map((row) => <ListRowSkeleton key={row} />)}
        </ul>
      </SettingsSheet>
    );
  }

  const searchable = calendars.length >= SEARCH_FROM;
  // Removing calendars can take the search away while it still holds a word.
  const typed = searchable ? fold(query.trim()) : "";
  const shown = typed ? calendars.filter((calendar) => fold(calendar.name).includes(typed)) : calendars;
  const only = calendars.length === 1 ? calendars[0] : undefined;
  const justStarted =
    only?.official && only.companyDefault && !only.regionCode && only.countryCode === way.companyCountry && way.people <= 1;

  return (
    <SettingsSheet className="max-w-[1000px] overflow-hidden">
      {searchable && (
        <SettingsSearchRow find={t("find")} query={query} onQuery={setQuery} className="border-b border-divider" />
      )}
      {typed && shown.length === 0 ? (
        <div className="py-12">
          <NoResults title={tCommon("emptyState.nothingCalled", { query: query.trim() })} />
        </div>
      ) : (
        <ul aria-label={t("list")} className="overflow-x-auto">
          {!typed && <CompanyDaysRow data={daysOff} />}
          {justStarted && <Note>{t("firstDay", { country: only.name })}</Note>}
          {shown.map((calendar) => <CalendarRow key={calendar.id} calendar={calendar} way={way} />)}
          {calendars.length === 0 && <NoCalendars />}
        </ul>
      )}
    </SettingsSheet>
  );
};

const CalendarRow: FC<{ calendar: HolidayCalendar; way: HolidayWaySettings }> = ({ calendar, way }) => {
  const t = useTranslations("holidays.calendars");
  const dates = useShortDates();
  const whoHasIt = useWhoHasIt(way.way);
  const { name, holidayCount, year, peopleCount, next, addedFor } = calendar;
  return (
    <ListRow
      mark={<CalendarMark calendar={calendar} size={32} />}
      title={name}
      href={`/settings/time/public-holidays/${calendar.id}`}
      chips={
        <>
          {calendar.companyDefault && <ChipText>{t("companyDefault")}</ChipText>}
          {addedFor && <Chip>{t("new")}</Chip>}
        </>
      }
      about={addedFor ? t("addedWhenJoined", { name: addedFor }) : whoHasIt(calendar.givers)}
      figures={[
        { value: holidayCount, label: t("holidaysIn", { count: holidayCount, year: String(year) }) },
        peopleCount === null ? null : { value: peopleCount, label: t("people", { count: peopleCount }) },
        next && { value: dates.date(next.date, { weekday: true, hideYear: true }), label: t("nextHoliday") },
      ]}
    />
  );
};
