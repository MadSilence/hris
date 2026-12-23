"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { Briefcase01Icon, Calendar03Icon, UserMultiple02Icon } from "@hugeicons/core-free-icons";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useHolidayDeleteImpact, useHolidayMutation } from "@/components/modules/publicHolidays/data";
import { datesOf, dayMonthRange } from "@/components/modules/publicHolidays/HolidayYear";
import { EffectLines, EffectLinesSkeleton, strong } from "@/components/modules/publicHolidays/RemoveCalendarDialog";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { formatLongDate, useDateStyle, useDisplayLanguage, useDisplayLocale } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import type { PublicHoliday } from "@/models/publicHolidays/holiday";
import { isDayOff, toYearDay, useDaysOffWeek } from "./yearOfHolidays";

/** Mounted while open. */
export const DeleteHolidayDialog: FC<{ holiday: PublicHoliday; onClose: () => void }> = ({ holiday, onClose }) => {
  const t = useTranslations("holidays.holidays.remove");
  const tCommon = useTranslations("common");
  const locale = useDisplayLocale();
  const language = useDisplayLanguage();
  const dateStyle = useDateStyle();
  const daysOffWeek = useDaysOffWeek();
  const impact = useHolidayDeleteImpact(holiday.calendarId, holiday.id);
  const remove = useHolidayMutation("deleteHolidayAction");

  const day = toYearDay(holiday);
  const dates = datesOf(day.from, day.to);
  const span = dates.length;
  const working = dates.filter((date) => !isDayOff(date, daysOffWeek)).length;
  const date = span > 1
    ? dayMonthRange(day.from, day.to, locale)
    : formatLongDate(day.from, { weekday: true, language, dateStyle });

  const confirm = async () => {
    try {
      await remove.mutateAsync([holiday.calendarId, holiday.id, holiday.version]);
      onClose();
    } catch {
      // The window stays open and shows the refusal.
    }
  };

  const { data } = impact;
  return (
    <ConfirmActionModal
      isOpen
      destructive
      title={t("title", { name: holiday.name })}
      description={
        data ? (
          <EffectLines
            effects={[
              // A weekend stays a day off with or without the holiday.
              ...(working > 0
                ? [{ id: "working", icon: Briefcase01Icon, text: t.rich("working", { b: strong, count: span, date }) }]
                : []),
              {
                id: "people",
                icon: UserMultiple02Icon,
                text: data.people > 0 ? t.rich("people", { b: strong, count: data.people, days: span }) : t.rich("nobody", { b: strong }),
              },
              ...(data.peopleWithLeave > 0
                ? [{
                    id: "leave",
                    icon: Calendar03Icon,
                    text: data.days > 0
                      ? t.rich("leaveCounted", { b: strong, count: data.peopleWithLeave, span, days: data.days })
                      : t.rich("leave", { b: strong, count: data.peopleWithLeave, span }),
                  }]
                : []),
            ]}
          />
        ) : impact.isError ? (
          <ErrorState compact error={impact.error} title={t("loadError")} onRetry={() => void impact.refetch()} />
        ) : (
          <EffectLinesSkeleton />
        )
      }
      confirmLabel={tCommon("actions.delete")}
      busyLabel={tCommon("actions.deleting")}
      confirmDisabled={impact.isLoading}
      isLoading={remove.isPending}
      errorMessage={remove.error ? messageForError(remove.error) : null}
      onConfirmAction={confirm}
      onCancelAction={onClose}
    />
  );
};
