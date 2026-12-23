"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { Briefcase01Icon, CalendarRemove01Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { EffectLines, strong } from "@/components/modules/publicHolidays/RemoveCalendarDialog";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import type { HolidayCalendar } from "@/models/publicHolidays/holidayCalendars";
import { useWho, type HolderWindowProps } from "./holders";
import { useHoldCalendarPick } from "./useHoldCalendarPick";

/** Mounted while open. Whoever is taken off is left with no public holidays, not with their usual calendar. */
export const RemovePeopleDialog: FC<HolderWindowProps & { calendar: HolidayCalendar }> = ({ calendar, holders, onClose, onDone }) => {
  const t = useTranslations("holidays.people.removeWindow");
  const tCommon = useTranslations("common");
  const { who, only, firstName, ids } = useWho(holders);
  const { pick, isPending, errorMessage } = useHoldCalendarPick();

  const confirm = async () => {
    const message = only ? t("done", { name: only.name }) : t("doneMany", { count: ids.length });
    if (await pick(ids, { kind: "NO_HOLIDAYS" }, message)) {
      onDone();
      onClose();
    }
  };

  return (
    <ConfirmActionModal
      isOpen
      destructive
      title={t("title", { who, calendar: calendar.name })}
      description={
        <EffectLines
          effects={[
            { id: "none", icon: CalendarRemove01Icon, text: t.rich("none", { b: strong }) },
            { id: "company", icon: Briefcase01Icon, text: t.rich("company", { b: strong }) },
            { id: "stays", icon: PencilEdit02Icon, text: firstName ? t.rich("stays", { b: strong, name: firstName }) : t.rich("staysMany", { b: strong }) },
          ]}
        />
      }
      confirmLabel={tCommon("actions.remove")}
      isLoading={isPending}
      errorMessage={errorMessage}
      onConfirmAction={confirm}
      onCancelAction={onClose}
    />
  );
};
