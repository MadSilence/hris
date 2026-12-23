"use client";

import { useState } from "react";
import { useInvalidateHolidays } from "@/components/modules/publicHolidays/data";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { tidyChoice } from "@/models/publicHolidays/calendarChoice";
import type { CalendarChoice } from "@/models/publicHolidays/holidayCalendars";

/** Gives people a calendar by hand, or takes it away, with Undo. A refusal is the caller's window to show. */
export const useHoldCalendarPick = () => {
  const invalidate = useInvalidateHolidays();
  const [isPending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  /** Resolves `true` once held. */
  const pick = async (personIds: string[], choice: CalendarChoice, message: string): Promise<boolean> => {
    setPending(true);
    setErrorMessage(null);
    try {
      return await holdWithUndo({
        kind: "HOLIDAY_CALENDAR_PICK",
        targetId: personIds[0],
        payload: { personIds, choice: tidyChoice(choice) },
        message,
        invalidate,
        quietRefusal: true,
        onRefused: (result) => setErrorMessage(result.errorMessage ?? fallbackErrorMessage()),
      });
    } finally {
      setPending(false);
    }
  };

  return { pick, isPending, errorMessage };
};
