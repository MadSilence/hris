"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { CalendarField } from "@/components/modules/publicHolidays/CalendarField";
import { CalendarMark } from "@/components/modules/publicHolidays/CalendarMark";
import { sameChoice, tidyChoice } from "@/models/publicHolidays/calendarChoice";
import type { CalendarChoice, PersonHolidayCalendar } from "@/models/publicHolidays/holidayCalendars";
import { ChangedFieldNote } from "../ChangedFieldNote";
import { RecordRow } from "../SectionCard";

const FIELD_ID = "holiday-calendar";

/** What the person has now, as a choice: picked by hand, or whatever gives everyone like them theirs. */
export const holidayChoiceOf = (current: PersonHolidayCalendar): CalendarChoice => {
  if (!current.byHand) return { kind: "USUAL" };
  return current.calendar ? { kind: "CALENDAR", calendarId: current.calendar.id } : { kind: "NO_HOLIDAYS" };
};

/** The way back to the automatic calendar. Where it comes from their country, the label must not tell which one. */
const useUsualLabel = () => {
  const t = useTranslations("holidays.person");
  return ({ usualGivenBy, usualPlace }: PersonHolidayCalendar): string => {
    if (usualGivenBy === "COMPANY") return t("usualCompany");
    if (usualGivenBy === "OFFICE" && usualPlace) {
      return /office$/i.test(usualPlace.trim())
        ? t("usualOfficeNamed", { office: usualPlace })
        : t("usualOffice", { office: usualPlace });
    }
    if (usualGivenBy === "TEAM" && usualPlace) return t("usualTeam", { team: usualPlace });
    return t("usual");
  };
};

/** Employment's Holiday calendar: its mark and name to read; with a draft, the calendar field. */
export const HolidayCalendarRow: React.FC<{
  current: PersonHolidayCalendar;
  draft: CalendarChoice | null;
  disabled?: boolean;
  onDraftChange: (draft: CalendarChoice) => void;
}> = ({ current, draft, disabled, onDraftChange }) => {
  const t = useTranslations("holidays.person");
  const usualLabel = useUsualLabel();
  const label = t("calendar");
  const { calendar } = current;

  if (!draft) {
    return (
      <RecordRow label={label} fieldId={FIELD_ID}>
        {calendar ? (
          <span className="inline-flex items-center gap-2">
            <CalendarMark calendar={calendar} size={20} />
            <span className="min-w-0 [overflow-wrap:anywhere]">{calendar.name}</span>
          </span>
        ) : t("noHolidays")}
      </RecordRow>
    );
  }

  const saved = holidayChoiceOf(current);
  return (
    <RecordRow label={label} state="edit" fieldId={FIELD_ID}>
      <CalendarField
        aria-label={label}
        value={draft}
        onChange={(choice) => onDraftChange(tidyChoice(choice))}
        extra={[
          { kind: "USUAL", label: usualLabel(current) },
          { kind: "NO_HOLIDAYS", label: t("noHolidays") },
        ]}
        fallbackLabel={sameChoice(draft, saved) ? calendar?.name : undefined}
        disabled={disabled}
      />
      {!sameChoice(draft, saved) && (
        <ChangedFieldNote was={calendar?.name ?? t("noHolidays")} onUndo={() => onDraftChange(saved)} />
      )}
    </RecordRow>
  );
};
