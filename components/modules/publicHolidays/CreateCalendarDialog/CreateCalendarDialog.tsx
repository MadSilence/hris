"use client";

import { useId, useMemo, useState, type FC, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogTitle } from "@/components/desact/dialog";
import { Input } from "@/components/desact/input";
import { FormError } from "@/components/feedback/FormError";
import { CalendarMark } from "@/components/modules/publicHolidays/CalendarMark";
import { IconPicker } from "@/components/modules/publicHolidays/IconPicker";
import { useCalendarChoices, useHolidayMutation } from "@/components/modules/publicHolidays/data";
import { SettingsField } from "@/components/ui/SettingsSheet";
import { Combobox, type ComboboxOption } from "@/components/ui/Combobox";
import { cn } from "@/lib/cn";
import {
  type CalendarChoice,
  type HolidayCalendarIcon,
} from "@/models/publicHolidays/holidayCalendars";
import { HOLIDAY_NAME_MAX } from "@/components/modules/publicHolidays/limits";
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

  const dirty = name.trim() !== "" || icon !== "CALENDAR" || start !== EMPTY;
  const close = () => {
    if (!create.isPending) onClose();
  };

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
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent unsaved={dirty} frame="simple" aria-describedby={undefined}>
        <form onSubmit={submit} noValidate className="flex flex-col gap-5">
          <DialogTitle>{t("title")}</DialogTitle>
          <SettingsField label={t("name")} htmlFor={`${id}-name`} error={nameError}>
            <Input
              id={`${id}-name`}
              value={name}
              maxLength={HOLIDAY_NAME_MAX}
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
            <DialogCancel onClick={close} disabled={create.isPending} />
            <Button type="submit" loading={create.isPending}>{t("submit")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
