"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useHolidayMutation } from "@/components/modules/publicHolidays/data";
import { usePlaceDraft } from "@/components/modules/settings/modules/places";
import { saveRefusal } from "@/lib/errors/savedElsewhere";
import type { HolidayCalendar } from "@/models/publicHolidays/holidayCalendars";
import { ActionError } from "@/lib/errors/ActionError";

/** What has been typed over an own calendar's settings. Held by the page, so another tab does not lose it. */
export const useDetailsDraft = (calendar: HolidayCalendar) => {
  const t = useTranslations("holidays.details");
  const { name, icon, weekendRule, weekendOnly } = calendar;
  const draft = usePlaceDraft({ name, icon, weekendRule, weekendOnly }, calendar.version);
  const update = useHolidayMutation("updateHolidayCalendarAction");
  const [tried, setTried] = useState(false);
  const { values } = draft;

  const refusedName = update.error instanceof ActionError ? update.error.fieldErrors?.name : undefined;

  /** Resolves `true` when nothing is left unsaved. */
  const save = async (): Promise<boolean> => {
    setTried(true);
    if (!values.name.trim()) return false;
    if (!draft.dirty) return true;
    try {
      await update.mutateAsync([
        calendar.id,
        {
          name: values.name.trim(),
          ...(values.icon && { icon: values.icon }),
          weekendRule: values.weekendRule,
          weekendOnly: values.weekendRule === "NONE" ? null : values.weekendOnly,
          version: draft.version ?? calendar.version,
        },
      ]);
    } catch (refusal) {
      draft.refused(refusal);
      return false;
    }
    draft.clear();
    setTried(false);
    return true;
  };

  return {
    values,
    dirty: draft.dirty,
    changes: draft.changes,
    savedElsewhere: draft.savedElsewhere,
    change: (part: Partial<typeof values>) => {
      if (update.error) update.reset();
      draft.change(part);
    },
    save,
    saving: update.isPending,
    nameError: tried && !values.name.trim() ? t("nameRequired") : refusedName,
    error: refusedName ? null : saveRefusal(update.error),
  };
};

export type DetailsDraft = ReturnType<typeof useDetailsDraft>;
