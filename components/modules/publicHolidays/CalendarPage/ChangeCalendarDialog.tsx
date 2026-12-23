"use client";

import { useId, useMemo, useState, type FC, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { FormError } from "@/components/feedback/FormError";
import { CalendarField } from "@/components/modules/publicHolidays/CalendarField";
import { SettingsField } from "@/components/modules/settings/shared/SettingsSheet";
import type { CalendarChoice, HolidayCalendar } from "@/models/publicHolidays/holidayCalendars";
import { useWho, type HolderWindowProps } from "./holders";
import { useHoldCalendarPick } from "./useHoldCalendarPick";

/** A calendar can be chosen by its id or by its country; both are the one these people already have. */
const isSame = (choice: CalendarChoice, calendar: HolidayCalendar) =>
  choice.kind === "CALENDAR"
    ? choice.calendarId === calendar.id
    : choice.kind === "COUNTRY" &&
      calendar.official &&
      choice.countryCode === calendar.countryCode &&
      (choice.regionCode ?? null) === (calendar.regionCode ?? null);

/** Mounted while open. */
export const ChangeCalendarDialog: FC<HolderWindowProps & { calendar: HolidayCalendar }> = ({ calendar, holders, onClose, onDone }) => {
  const t = useTranslations("holidays.people.changeWindow");
  const id = useId();
  const { who, firstName, ids } = useWho(holders);
  const [choice, setChoice] = useState<CalendarChoice | null>(null);
  const { pick, isPending, errorMessage } = useHoldCalendarPick();
  const someByHand = holders.some((one) => one.givenBy === null);
  const extra = useMemo(
    () => (someByHand ? [{ kind: "USUAL" as const, label: t("usual") }] : undefined),
    [someByHand, t],
  );

  const usualHint = firstName ? t("usualHint", { name: firstName }) : t("usualHintMany");
  const close = () => {
    if (!isPending) onClose();
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!choice || isPending) return;
    if (await pick(ids, choice, t("done", { who }))) {
      onDone();
      onClose();
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent frame="simple" className="sm:max-w-[560px]" aria-describedby={undefined}>
        <form onSubmit={(event) => void submit(event)} noValidate>
          <DialogHeader>
            <DialogTitle>{t("title", { who })}</DialogTitle>
          </DialogHeader>
          <div className="mt-5">
            <SettingsField label={t("field")} htmlFor={id} hint={choice?.kind === "USUAL" ? usualHint : t("handHint")}>
              <CalendarField id={id} value={choice} onChange={setChoice} extra={extra} placeholder={t("pick")} disabled={isPending} />
            </SettingsField>
          </div>
          <FormError message={errorMessage} className="mt-4" />
          <DialogFooter className="mt-7">
            <DialogCancel disabled={isPending} onClick={close} />
            <Button type="submit" disabled={!choice || isSame(choice, calendar)} loading={isPending}>{t("confirm")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
