"use client";

import { useId, useRef, useState, type FC, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Calendar03Icon, UserMultiple02Icon } from "@hugeicons/core-free-icons";
import { PublicHolidayDayPart } from "@/api/modules/publicHolidays/holidays/dto";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogTitle } from "@/components/desact/dialog";
import { Input } from "@/components/desact/input";
import { Switch } from "@/components/desact/switch";
import { FormError } from "@/components/feedback/FormError";
import { useCompanyDayImpact, useHolidayMutation } from "@/components/modules/publicHolidays/data";
import { EffectLines, strong, type Effect } from "@/components/modules/publicHolidays/RemoveCalendarDialog";
import { SettingsField } from "@/components/modules/settings/shared/SettingsSheet";
import { ConfirmCancelModal, submitFormIn, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { DateRangePicker, type IsoRange } from "@/components/ui/DatePicker";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import type { CompanyDayOff } from "@/models/publicHolidays/holidayCalendars";
import { ActionError } from "@/lib/errors/ActionError";

export type CompanyDayDialogProps = {
  /** The day off being changed, as it falls in `year`; without it a new one is added. */
  day?: CompanyDayOff;
  /** The year the day was opened from. */
  year: number;
  /** How many people work here. */
  people: number;
  /** The date a new day off starts with. */
  date?: string;
  onClose: () => void;
  /** Saved, with the first date it now has. */
  onSaved?: (from: string) => void;
  onDelete?: () => void;
};

const NAME_MAX = 120;
const MAX_DAYS = 31;

/** Adds or changes a day off for the whole company, saying whom it touches. */
export const CompanyDayDialog: FC<CompanyDayDialogProps> = ({
  day, year, people, date, onClose, onSaved, onDelete,
}) => {
  const t = useTranslations("holidays.companyDays");
  const tCommon = useTranslations("common");
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [name, setName] = useState(day?.name ?? "");
  const [range, setRange] = useState<IsoRange | null>(day ? { start: day.from, end: day.to } : date ? { start: date, end: date } : null);
  const days = range && { from: range.start, to: range.end };
  const [dayPart, setDayPart] = useState(day?.dayPart ?? PublicHolidayDayPart.FullDay);
  const [repeatsYearly, setRepeats] = useState(day?.repeatsYearly ?? false);
  const [tried, setTried] = useState(false);
  const create = useHolidayMutation("createCompanyDayOffAction");
  const update = useHolidayMutation("updateCompanyDayOffAction");
  const saving = create.isPending || update.isPending;

  const moved = !day || !days || days.from !== day.from || days.to !== day.to;
  // The count does not depend on the name, and a constant one is not asked about again at every letter.
  const impact = useCompanyDayImpact(days && moved ? { name: t("title"), ...days, dayPart, repeatsYearly } : null).data;

  const error = (create.error ?? update.error) as ActionError | null;
  const nameError = tried && !name.trim() ? t("nameRequired") : error?.fieldErrors?.name;
  const dateError = tried && !days ? t("dateRequired") : error?.fieldErrors?.from;

  const changes = (day
    ? [name !== day.name, moved, dayPart !== day.dayPart, repeatsYearly !== day.repeatsYearly]
    : [name.trim() !== "", repeatsYearly, dayPart !== PublicHolidayDayPart.FullDay, (days?.from ?? date) !== date || days?.to !== date]
  ).filter(Boolean).length;
  const { requestClose, confirmProps } = useConfirmDiscard({
    dirty: changes > 0,
    changes,
    busy: saving,
    onClose,
    onSave: () => submitFormIn(box),
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (!name.trim() || !days || saving) return;
    const body = { name: name.trim(), ...days, dayPart, repeatsYearly };
    try {
      if (day) await update.mutateAsync([day.id, { ...body, year, version: day.version }]);
      else await create.mutateAsync([body]);
      onClose();
      onSaved?.(days.from);
    } catch {
      // Shown in the window from the mutation's error.
    }
  };

  const effects: Effect[] = [
    { id: "people", icon: UserMultiple02Icon, text: t.rich("getIt", { b: strong, count: impact?.people ?? people }) },
  ];
  if (impact && impact.peopleWithLeave > 0) {
    effects.push({ id: "leave", icon: Calendar03Icon, text: t.rich("haveLeave", { b: strong, count: impact.peopleWithLeave }) });
  }

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && requestClose()}>
        <DialogContent ref={box} frame="simple" aria-describedby={undefined}>
          <form onSubmit={submit} noValidate className="flex flex-col gap-5">
            <DialogTitle>{day ? t("editTitle") : t("addTitle")}</DialogTitle>
            <SettingsField label={t("name")} htmlFor={`${id}-name`} error={nameError}>
              <Input
                id={`${id}-name`}
                value={name}
                maxLength={NAME_MAX}
                onChange={(event) => setName(event.target.value)}
                aria-required
                aria-invalid={Boolean(nameError) || undefined}
                disabled={saving}
                autoFocus
              />
            </SettingsField>
            <SettingsField label={t("date")} htmlFor={`${id}-date`} hint={t("dateHint")} error={dateError}>
              <DateRangePicker
                singleDay
                openOnYear={year}
                id={`${id}-date`}
                value={range}
                onChange={setRange}
                placeholder={t("pickDate")}
                maxDays={MAX_DAYS}
                clearable={false}
                invalid={Boolean(dateError)}
                disabled={saving}
              />
            </SettingsField>
            <SettingsField
              label={t("length")}
              labelId={`${id}-length`}
              hint={dayPart === PublicHolidayDayPart.HalfDay ? t("halfHint") : undefined}
            >
              <SegmentedControl<PublicHolidayDayPart>
                size="pill"
                accent
                fill={false}
                className="self-start"
                aria-labelledby={`${id}-length`}
                value={dayPart}
                onChange={setDayPart}
                disabled={saving}
                options={[
                  { value: PublicHolidayDayPart.FullDay, label: t("fullDay") },
                  { value: PublicHolidayDayPart.HalfDay, label: t("halfDay") },
                ]}
              />
            </SettingsField>
            <div className="flex items-start gap-2.5">
              <Switch id={`${id}-repeat`} checked={repeatsYearly} onCheckedChange={setRepeats} disabled={saving} />
              <div className="flex min-w-0 flex-col gap-0.5">
                <label htmlFor={`${id}-repeat`} className="text-body text-primary">{t("repeat")}</label>
                {day?.repeatsYearly && <span className="text-hint text-tertiary">{t("repeatEditHint", { year: String(year) })}</span>}
              </div>
            </div>
            <div className="border-t border-divider pt-5">
              <EffectLines effects={effects} />
            </div>
            <FormError message={error && !error.fieldErrors?.name && !error.fieldErrors?.from ? error.message : null} />
            <DialogFooter>
              {day && onDelete && (
                <Button type="button" variant="destructive" className="sm:mr-auto" onClick={onDelete} disabled={saving}>
                  {tCommon("actions.delete")}
                </Button>
              )}
              <DialogCancel onClick={requestClose} disabled={saving} />
              <Button type="submit" loading={saving}>{day ? tCommon("actions.save") : t("add")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal {...confirmProps} />
    </>
  );
};
