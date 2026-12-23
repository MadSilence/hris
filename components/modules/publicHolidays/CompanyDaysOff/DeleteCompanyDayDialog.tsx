"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { Calendar03Icon, RepeatOffIcon, UserMultiple02Icon } from "@hugeicons/core-free-icons";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/desact/alert-dialog";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { useDaysOffWeek } from "@/components/modules/publicHolidays/CalendarPage/yearOfHolidays";
import { useCompanyDayDeleteImpact, useHolidayMutation } from "@/components/modules/publicHolidays/data";
import { EffectLines, EffectLinesSkeleton, strong, type Effect } from "@/components/modules/publicHolidays/RemoveCalendarDialog";
import { useShortDates } from "@/lib/date";
import { showSuccess } from "@/lib/errors/errorToast";
import type { CompanyDayOff } from "@/models/publicHolidays/holidayCalendars";
import { countDays } from "./countDays";

type Props = { day: CompanyDayOff; year: number; onClose: () => void };

/** Deletes a company day off; one that repeats goes from `year` on and stays in the years before. */
export const DeleteCompanyDayDialog: FC<Props> = ({ day, year, onClose }) => {
  const t = useTranslations("holidays.companyDays");
  const tCommon = useTranslations("common");
  const dates = useShortDates();
  const daysOffWeek = useDaysOffWeek();
  const impact = useCompanyDayDeleteImpact({ id: day.id, year });
  const remove = useHolidayMutation("deleteCompanyDayOffAction");

  const confirm = async () => {
    try {
      await remove.mutateAsync([day.id, year, day.version]);
      onClose();
      showSuccess(t("deleted", { name: day.name }));
    } catch {
      // Shown in the window from the mutation's error.
    }
  };

  const effects: Effect[] = [];
  if (impact.data) {
    const { people, peopleWithLeave, days } = impact.data;
    const { working, total } = countDays([day], year, daysOffWeek);
    if (working > 0) {
      const when = day.from === day.to ? dates.date(day.from, { weekday: true }) : dates.range(day.from, day.to);
      effects.push({ id: "date", icon: Calendar03Icon, text: t.rich("becomesWorking", { b: strong, date: when, count: working }) });
    }
    effects.push({ id: "people", icon: UserMultiple02Icon, text: t.rich("loseIt", { b: strong, count: people, days: total }) });
    if (peopleWithLeave > 0) {
      effects.push({
        id: "leave",
        icon: Calendar03Icon,
        text: t.rich("takesLeave", { b: strong, count: peopleWithLeave, days }),
      });
    }
    if (day.repeatsYearly) effects.push({ id: "repeat", icon: RepeatOffIcon, text: t("stopsRepeating") });
  }

  return (
    <AlertDialog open onOpenChange={(open) => !open && !remove.isPending && onClose()}>
      <AlertDialogContent aria-describedby={undefined} className="gap-6 rounded-simple-dialog p-8 sm:max-w-[560px]">
        <AlertDialogTitle className="text-dialog-title break-words">{t("deleteTitle", { name: day.name })}</AlertDialogTitle>
        {impact.isError ? (
          <ErrorState compact error={impact.error} onRetry={() => void impact.refetch()} />
        ) : impact.data ? (
          <EffectLines effects={effects} />
        ) : (
          <EffectLinesSkeleton />
        )}
        <FormError message={remove.error?.message} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={remove.isPending}>{tCommon("actions.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            destructive
            disabled={!impact.data || remove.isPending}
            onClick={(event) => {
              event.preventDefault();
              void confirm();
            }}
          >
            {tCommon("actions.delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
