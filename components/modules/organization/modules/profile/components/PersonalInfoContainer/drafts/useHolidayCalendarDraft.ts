"use client";

import { reasonOf } from "@/lib/errors/errorMessages";
import { useState } from "react";
import { useCanAccess } from "@/components/auth/useAccess";
import { useHolidayMutation, usePersonHolidayCalendar } from "@/components/modules/publicHolidays/data";
import { sameChoice } from "@/models/publicHolidays/calendarChoice";
import type { CalendarChoice } from "@/models/publicHolidays/holidayCalendars";
import type { User } from "@/models/user/User";
import { holidayChoiceOf } from "../components/HolidayCalendarRow";
import type { SaveOutcome } from "./saveOutcome";

/** The holiday calendar as picked; `draft` is null outside Edit or for a reader who may not change calendars. */
export const useHolidayCalendarDraft = (user: User | undefined) => {
  // A reader the server refuses gets no row: whose holidays somebody has is not everyone's to see.
  const current = usePersonHolidayCalendar(user?.id ?? "", Boolean(user)).data;
  const mayEdit = useCanAccess("ORG.PUBLIC_HOLIDAY_CALENDAR", "EDIT");
  const saving = useHolidayMutation("setPersonHolidayCalendarAction");
  const [draft, setDraft] = useState<CalendarChoice | null>(null);

  const save = async (): Promise<SaveOutcome> => {
    if (!user || !draft) return "saved";
    try {
      await saving.mutateAsync([user.id, draft]);
      return "saved";
    } catch (error) {
      return { refused: reasonOf(error) };
    }
  };

  return {
    current,
    mayEdit,
    draft,
    isChanged: Boolean(draft && current && !sameChoice(draft, holidayChoiceOf(current))),
    set: setDraft,
    open: () => setDraft(mayEdit && current ? holidayChoiceOf(current) : null),
    close: () => setDraft(null),
    save,
  };
};
