"use client";

import { useId, useRef, useState, type FC, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { PublicHolidayDayPart } from "@/api/modules/publicHolidays/holidays/dto";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Input } from "@/components/desact/input";
import { FormError } from "@/components/feedback/FormError";
import { useHolidayMutation } from "@/components/modules/publicHolidays/data";
import { SettingsField } from "@/components/modules/settings/shared/SettingsSheet";
import { ConfirmCancelModal, submitFormIn } from "@/components/ui/ConfirmCancelModal";
import { DateRangePicker, type IsoRange } from "@/components/ui/DatePicker";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { messageForError } from "@/lib/errors/errorMessages";
import type { PublicHoliday } from "@/models/publicHolidays/holiday";
import { MAX_HOLIDAY_DAYS, MAX_HOLIDAY_NAME } from "./AddHolidaysDialog";
import { ActionError } from "@/lib/errors/ActionError";
import { changedFields } from "@/lib/changedFields";

/** Mounted while open. The dates are the holiday's own, not the ones the weekend rule moved it to. */
export const EditHolidayDialog: FC<{
  holiday: PublicHoliday;
  onClose: () => void;
  onDelete: () => void;
}> = ({ holiday, onClose, onDelete }) => {
  const t = useTranslations("holidays.holidays.form");
  const tCommon = useTranslations("common");
  const id = useId();
  const [name, setName] = useState(holiday.name);
  const [range, setRange] = useState<IsoRange>({ start: holiday.holidayDate, end: holiday.endDate });
  const [dayPart, setDayPart] = useState(holiday.dayPart);
  const [tried, setTried] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const update = useHolidayMutation("updateHolidayAction");

  const dirty =
    name !== holiday.name ||
    range.start !== holiday.holidayDate ||
    range.end !== holiday.endDate ||
    dayPart !== holiday.dayPart;
  const refused = update.error instanceof ActionError ? update.error.fieldErrors?.name : undefined;
  const nameError = tried && !name.trim() ? t("nameRequired") : refused;

  const close = () => {
    if (update.isPending) return;
    if (dirty) setLeaving(true);
    else onClose();
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (update.isPending) return;
    setTried(true);
    if (!name.trim()) return;
    if (!dirty) return onClose();
    try {
      await update.mutateAsync([
        holiday.calendarId,
        holiday.id,
        { name: name.trim(), from: range.start, to: range.end, dayPart, version: holiday.version },
      ]);
    } catch {
      // The refusal is the mutation's error, shown in the window.
      return;
    }
    onClose();
  };

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && close()}>
        <DialogContent ref={box} frame="simple" aria-describedby={undefined}>
          <form onSubmit={(event) => void save(event)} noValidate>
            <DialogHeader>
              <DialogTitle>{t("editTitle")}</DialogTitle>
            </DialogHeader>
            <div className="mt-5 flex flex-col gap-5">
              <SettingsField label={t("name")} htmlFor={`${id}-name`} error={nameError}>
                <Input
                  id={`${id}-name`}
                  value={name}
                  maxLength={MAX_HOLIDAY_NAME}
                  onChange={(event) => setName(event.target.value)}
                  aria-invalid={Boolean(nameError) || undefined}
                  disabled={update.isPending}
                  autoFocus
                />
              </SettingsField>
              <SettingsField label={t("date")} htmlFor={`${id}-date`} hint={t("severalHint")}>
                <DateRangePicker
                  singleDay
                  id={`${id}-date`}
                  value={range}
                  onChange={(next) => next && setRange(next)}
                  maxDays={MAX_HOLIDAY_DAYS}
                  clearable={false}
                  disabled={update.isPending}
                />
              </SettingsField>
              <SettingsField label={t("length")} labelId={`${id}-length`} hint={t("halfHint")}>
                <SegmentedControl<PublicHolidayDayPart>
                  size="pill"
                  accent
                  fill={false}
                  className="self-start"
                  aria-labelledby={`${id}-length`}
                  value={dayPart}
                  onChange={setDayPart}
                  disabled={update.isPending}
                  options={[
                    { value: PublicHolidayDayPart.FullDay, label: t("full") },
                    { value: PublicHolidayDayPart.HalfDay, label: t("half") },
                  ]}
                />
              </SettingsField>
            </div>
            <FormError message={update.error && !refused ? messageForError(update.error) : null} className="mt-4" />
            <DialogFooter className="mt-7 sm:justify-between">
              <Button type="button" variant="ghost" className="-ml-3.5 text-danger-text" disabled={update.isPending} onClick={onDelete}>
                {tCommon("actions.delete")}
              </Button>
              <span className="flex flex-col-reverse gap-2 sm:flex-row">
                <DialogCancel disabled={update.isPending} onClick={close} />
                <Button type="submit" loading={update.isPending}>{tCommon("actions.save")}</Button>
              </span>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        isOpen={leaving}
        onSaveAction={() => submitFormIn(box)}
        onCancelAction={() => setLeaving(false)}
        onConfirmAction={onClose}
        changes={changedFields(
          { name: holiday.name, from: holiday.holidayDate, to: holiday.endDate, dayPart: holiday.dayPart },
          { name, from: range.start, to: range.end, dayPart },
        ).length}
      />
    </>
  );
};
