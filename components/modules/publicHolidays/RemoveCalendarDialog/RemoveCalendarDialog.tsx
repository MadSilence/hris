"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Calendar03Icon, Delete02Icon, Location01Icon, UserMultiple02Icon } from "@hugeicons/core-free-icons";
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
import { useCalendarRemoval, useHolidayWay, useInvalidateHolidays } from "@/components/modules/publicHolidays/data";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { CalendarRemoval, HolidayCalendar } from "@/models/publicHolidays/holidayCalendars";
import { EffectLines, EffectLinesSkeleton, strong, type Effect } from "./EffectLines";

export type RemoveCalendarDialogProps = {
  /** `null` is closed. */
  calendar: HolidayCalendar | null;
  onClose: () => void;
  /** Called once the removal is held, before Undo runs out: a calendar's own page leaves for the list. */
  onRemoved?: () => void;
};

/** Remove a country's calendar or delete an own one, with Undo. */
export const RemoveCalendarDialog: FC<RemoveCalendarDialogProps> = ({ calendar, ...props }) =>
  calendar ? <Window key={calendar.id} calendar={calendar} {...props} /> : null;

const Window: FC<RemoveCalendarDialogProps & { calendar: HolidayCalendar }> = ({ calendar, onClose, onRemoved }) => {
  const t = useTranslations("holidays.remove");
  const tCommon = useTranslations("common");
  const removal = useCalendarRemoval(calendar.id);
  const invalidate = useInvalidateHolidays();
  const [pending, setPending] = useState(false);
  const [refused, setRefused] = useState<string | null>(null);
  const { name, official } = calendar;

  const confirm = async () => {
    setPending(true);
    setRefused(null);
    try {
      const held = await holdWithUndo({
        kind: "HOLIDAY_CALENDAR_REMOVE",
        targetId: calendar.id,
        payload: { version: calendar.version },
        message: official ? t("removed", { name }) : t("deleted", { name }),
        invalidate,
        quietRefusal: true,
        onRefused: (result) => setRefused(result.errorMessage ?? fallbackErrorMessage()),
      });
      if (!held) return;
      onClose();
      onRemoved?.();
    } finally {
      setPending(false);
    }
  };

  const facts = removal.data;
  return (
    <AlertDialog open onOpenChange={(open) => !open && !pending && onClose()}>
      <AlertDialogContent aria-describedby={undefined} className="gap-6 rounded-simple-dialog p-8 sm:max-w-[560px]">
        <AlertDialogTitle className="text-dialog-title break-words">
          {official ? t("removeTitle", { name }) : t("deleteTitle", { name })}
        </AlertDialogTitle>
        {removal.isError ? (
          <ErrorState compact error={removal.error} onRetry={() => void removal.refetch()} />
        ) : !facts ? (
          <EffectLinesSkeleton />
        ) : facts.keeps ? (
          <p className="text-body text-secondary">
            {facts.keeps === "COMPANY_CALENDAR" ? t("isCompanys") : t("countryInUse", { name })}
          </p>
        ) : (
          <Effects calendar={calendar} facts={facts} />
        )}
        <FormError message={refused} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>{tCommon("actions.cancel")}</AlertDialogCancel>
          {!facts?.keeps && !removal.isError && (
            <AlertDialogAction
              destructive
              disabled={!facts || pending}
              onClick={(event) => {
                event.preventDefault();
                void confirm();
              }}
            >
              {official ? tCommon("actions.remove") : tCommon("actions.delete")}
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

const Effects: FC<{ calendar: HolidayCalendar; facts: CalendarRemoval }> = ({ calendar, facts }) => {
  const t = useTranslations("holidays.remove");
  const way = useHolidayWay().data?.way;
  const effects: Effect[] = [];
  if (facts.people > 0) {
    // Only where everyone gets the company's calendar is it known which one people move to.
    const toCompany = calendar.official && way === "EVERYONE" && facts.companyCalendar;
    effects.push({
      id: "people",
      icon: UserMultiple02Icon,
      text: toCompany
        ? t.rich("toCompany", { b: strong, count: facts.people, calendar: toCompany })
        : t.rich("toUsual", { b: strong, count: facts.people }),
    });
  }
  if (!calendar.official && facts.holidays > 0) {
    effects.push({ id: "holidays", icon: Delete02Icon, text: t.rich("holidaysDeleted", { b: strong, count: facts.holidays }) });
  }
  if (facts.people > 0) effects.push({ id: "recount", icon: Calendar03Icon, text: t("recounted") });
  if (calendar.official) {
    effects.push({ id: "listed", icon: Location01Icon, text: t.rich("staysListed", { b: strong, name: calendar.name }) });
  }
  return <EffectLines effects={effects} />;
};
