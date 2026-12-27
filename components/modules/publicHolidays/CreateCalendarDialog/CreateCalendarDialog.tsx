"use client";

import { useId, useMemo, useRef, useState, type FC, type FormEvent, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { FormError } from "@/components/feedback/FormError";
import { CALENDAR_ICONS, CalendarMark } from "@/components/modules/publicHolidays/CalendarMark";
import { useCalendarChoices, useHolidayMutation } from "@/components/modules/publicHolidays/data";
import { SettingsField } from "@/components/modules/settings/shared/SettingsSheet";
import { Combobox, type ComboboxOption } from "@/components/ui/Combobox";
import { ConfirmCancelModal, submitFormIn, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { cn } from "@/lib/cn";
import {
  HOLIDAY_CALENDAR_ICONS,
  type CalendarChoice,
  type HolidayCalendarIcon,
} from "@/models/publicHolidays/holidayCalendars";
import { readNameRefusal } from "./nameRefusal";

export type CreateCalendarDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called with the new calendar once it exists; without it the window opens the calendar's page. */
  onCreated?: (calendarId: string, name: string) => void;
};

/** Make your own calendar. */
export const CreateCalendarDialog: FC<CreateCalendarDialogProps> = ({ open, onOpenChange, onCreated }) =>
  open ? <Window onClose={() => onOpenChange(false)} onCreated={onCreated} /> : null;

const EMPTY = "empty";
const OWN = "own:";
const PLACE = "place:";
const NAME_MAX = 120;

const toChoice = (value: string): CalendarChoice | null => {
  if (value.startsWith(OWN)) return { kind: "CALENDAR", calendarId: value.slice(OWN.length) };
  if (!value.startsWith(PLACE)) return null;
  const [countryCode, regionCode = null] = value.slice(PLACE.length).split("/");
  return { kind: "COUNTRY", countryCode, regionCode };
};

const Window: FC<{ onClose: () => void; onCreated?: CreateCalendarDialogProps["onCreated"] }> = ({ onClose, onCreated }) => {
  const t = useTranslations("holidays.own");
  const router = useRouter();
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState<HolidayCalendarIcon>("CALENDAR");
  const [start, setStart] = useState(EMPTY);
  const [tried, setTried] = useState(false);
  const choices = useCalendarChoices();
  const create = useHolidayMutation("createHolidayCalendarAction");
  const refusal = readNameRefusal(create.error, t("nameTaken"));
  const nameError = tried && !name.trim() ? t("nameRequired") : refusal.name;

  const { options, titles } = useMemo(() => {
    const listed: ComboboxOption[] = [{ value: EMPTY, label: t("empty") }];
    const full = new Map<string, string>();
    for (const own of choices.data?.own ?? []) {
      listed.push({ value: OWN + own.id, label: own.name, icon: <CalendarMark calendar={own} />, group: t("yours") });
    }
    for (const country of choices.data?.countries ?? []) {
      const mark = <CalendarMark calendar={{ icon: null, countryCode: country.code }} />;
      const group = t("allCountries");
      listed.push({ value: PLACE + country.code, label: country.name, keywords: country.code, icon: mark, group });
      for (const region of country.regions) {
        const value = `${PLACE}${country.code}/${region.code}`;
        listed.push({ value, label: region.name, keywords: country.name, group, depth: 2 });
        full.set(value, t("place", { country: country.name, region: region.name }));
      }
    }
    return { options: listed, titles: full };
  }, [choices.data, t]);

  const { requestClose, confirmProps } = useConfirmDiscard({
    dirty: name.trim() !== "" || icon !== "CALENDAR" || start !== EMPTY,
    changes: [name.trim() !== "", icon !== "CALENDAR", start !== EMPTY].filter(Boolean).length,
    busy: create.isPending,
    onClose,
    onSave: () => submitFormIn(box),
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    const wanted = name.trim();
    if (!wanted || create.isPending) return;
    try {
      const made = await create.mutateAsync([{ name: wanted, icon, startFrom: toChoice(start) }]);
      onClose();
      if (onCreated) onCreated(made.id, wanted);
      else router.push(`/settings/time/public-holidays/${made.id}`);
    } catch {
      // Shown in the window from the mutation's error.
    }
  };

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && requestClose()}>
        <DialogContent ref={box} frame="simple" aria-describedby={undefined}>
          <form onSubmit={submit} noValidate className="flex flex-col gap-5">
            <DialogTitle>{t("title")}</DialogTitle>
            <SettingsField label={t("name")} htmlFor={`${id}-name`} error={nameError}>
              <Input
                id={`${id}-name`}
                value={name}
                maxLength={NAME_MAX}
                onChange={(event) => {
                  setName(event.target.value);
                  create.reset();
                }}
                aria-required
                aria-invalid={Boolean(nameError) || undefined}
                disabled={create.isPending}
                autoFocus
              />
            </SettingsField>
            <SettingsField label={t("icon")} labelId={`${id}-icon`}>
              <IconPicker labelledBy={`${id}-icon`} value={icon} onChange={setIcon} disabled={create.isPending} />
            </SettingsField>
            <SettingsField
              label={t("startFrom")}
              htmlFor={`${id}-start`}
              hint={choices.isError ? t("loadFailed") : t("startHint")}
            >
              <Combobox
                id={`${id}-start`}
                options={options}
                value={start}
                onChange={(value) => setStart(value ?? EMPTY)}
                clearable={false}
                displayLabel={titles.get(start)}
                findLabel={t("find")}
                disabled={create.isPending}
              />
            </SettingsField>
            <FormError message={refusal.form} />
            <DialogFooter className="pt-1">
              <DialogCancel onClick={requestClose} disabled={create.isPending} />
              <Button type="submit" loading={create.isPending}>{t("submit")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal {...confirmProps} />
    </>
  );
};

const IconPicker: FC<{
  labelledBy: string;
  value: HolidayCalendarIcon;
  onChange: (icon: HolidayCalendarIcon) => void;
  disabled?: boolean;
}> = ({ labelledBy, value, onChange, disabled }) => {
  const t = useTranslations("holidays.own.icons");
  const refs = useRef<Partial<Record<HolidayCalendarIcon, HTMLButtonElement | null>>>({});

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const count = HOLIDAY_CALENDAR_ICONS.length;
    const next = HOLIDAY_CALENDAR_ICONS[(HOLIDAY_CALENDAR_ICONS.indexOf(value) + step + count) % count];
    onChange(next);
    refs.current[next]?.focus();
  };

  return (
    <div role="radiogroup" aria-labelledby={labelledBy} onKeyDown={onKeyDown} className="flex flex-wrap gap-2">
      {HOLIDAY_CALENDAR_ICONS.map((one) => {
        const on = one === value;
        return (
          <button
            key={one}
            ref={(el) => {
              refs.current[one] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={t(one)}
            tabIndex={on ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(one)}
            className={cn(
              "flex size-9 items-center justify-center rounded-pill outline-none focus-visible:shadow-focus",
              on ? "bg-accent-subtle text-accent-text ring-2 ring-accent" : "bg-mist text-secondary hover:text-primary",
            )}
          >
            <Icon icon={CALENDAR_ICONS[one]} className="size-[18px]" />
          </button>
        );
      })}
    </div>
  );
};
