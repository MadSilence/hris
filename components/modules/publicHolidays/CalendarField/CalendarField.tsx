"use client";

import { useMemo, useRef, useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, ArrowUp01Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { useCanAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { CalendarMark } from "@/components/modules/publicHolidays/CalendarMark";
import { CreateCalendarDialog } from "@/components/modules/publicHolidays/CreateCalendarDialog";
import { useCalendarChoices } from "@/components/modules/publicHolidays/data";
import { Combobox, type ComboboxOption } from "@/components/ui/Combobox";
import { cn } from "@/lib/cn";
import type { CalendarChoice } from "@/models/publicHolidays/holidayCalendars";
import { findCalendars, type ListedCountry } from "./calendarOptions";
import { ownKey, placeKey, useCalendarReader } from "./useCalendarReader";

export type CalendarFieldProps = {
  /** `null` while nothing is picked. */
  value: CalendarChoice | null;
  onChange: (choice: CalendarChoice) => void;
  /** Options under the divider, in this order, beside the calendars every field offers. */
  extra?: { kind: "COMPANY_CALENDAR" | "COUNTRY_THEY_LIVE_IN" | "NO_HOLIDAYS" | "USUAL"; label: string }[];
  /** What the closed field reads for a calendar the choices do not hold yet. */
  fallbackLabel?: string;
  /** A country whose region nobody has picked: the empty field asks for it and opens on its regions. */
  regionOf?: string;
  /** What the empty field reads. */
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
};

const NOTHING: NonNullable<CalendarFieldProps["extra"]> = [];
const REGIONS = "regions:";
const ASKING = "asking";

/** The one calendar field of the product: the company's calendars, its country, every country with its regions. */
export const CalendarField: FC<CalendarFieldProps> = ({
  value,
  onChange,
  extra = NOTHING,
  fallbackLabel,
  regionOf,
  placeholder,
  disabled,
  invalid,
  id,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  className,
}) => {
  const t = useTranslations("holidays.field");
  const tCommon = useTranslations("common");
  const choices = useCalendarChoices();
  const read = useCalendarReader();
  const canMake = useCanAccess("ORG.PUBLIC_HOLIDAY_CALENDAR", "EDIT");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [opened, setOpened] = useState<string[]>([]);
  const [making, setMaking] = useState(false);
  const [made, setMade] = useState<{ id: string; name: string } | null>(null);
  // The list closes after every press on a row; one that only opens a country's regions keeps it open.
  const staysOpen = useRef(false);

  const current = value ? read(value) : null;
  const asking = !value && regionOf ? regionOf : null;

  const { options, byValue } = useMemo(() => {
    const options: ComboboxOption[] = [];
    const byValue = new Map<string, CalendarChoice>();
    const add = (option: ComboboxOption, choice?: CalendarChoice) => {
      options.push(option);
      if (choice) byValue.set(option.value, choice);
    };
    if (choices.data) {
      const found = findCalendars(choices.data, query, opened);
      const typed = query.trim() !== "";
      const group = (name: string) => (typed ? undefined : name);

      for (const calendar of found.own) {
        add(
          { value: ownKey(calendar.id), label: calendar.name, icon: <CalendarMark calendar={calendar} />, group: group(t("yourCalendars")) },
          { kind: "CALENDAR", calendarId: calendar.id },
        );
      }
      const country = ({ country: one, regions, national, open: unfolded }: ListedCountry, under: string) => {
        const mark = <CalendarMark calendar={{ icon: null, countryCode: one.code }} />;
        if (!one.regions.length) {
          add({ value: one.code, label: one.name, icon: mark, group: group(under) }, { kind: "COUNTRY", countryCode: one.code });
          return;
        }
        add({
          value: REGIONS + one.code,
          label: one.name,
          icon: mark,
          group: group(under),
          disabled: typed,
          trailing: typed ? undefined : (
            <span className="-mr-6 ml-auto flex flex-1 items-center justify-end gap-1 text-label font-normal text-tertiary">
              {t("regions")}
              <Icon icon={unfolded ? ArrowUp01Icon : ArrowDown01Icon} className="size-3" />
            </span>
          ),
        });
        const part = (regionCode: string | null, name: string, holidays: number) => {
          const key = placeKey(one.code, regionCode);
          add(
            {
              value: key,
              label: name,
              depth: 2,
              group: group(under),
              trailing: (
                <span className={cn("ml-auto flex-1 text-right text-label font-normal text-tertiary tabular-nums", current?.key !== key && "-mr-6")}>
                  {holidays}
                </span>
              ),
            },
            { kind: "COUNTRY", countryCode: one.code, regionCode },
          );
        };
        if (national) part(null, t("nationalOnly"), one.holidays);
        for (const region of regions) part(region.code, region.name, region.holidays);
      };
      for (const one of found.companyCountry) country(one, t("companyCountry"));
      for (const one of found.countries) country(one, t("allCountries"));
    }
    for (const { kind, label: name } of extra) {
      add({ value: kind, label: name, icon: read({ kind }).mark, special: true }, { kind });
    }
    return { options, byValue };
  }, [choices.data, query, opened, extra, read, current?.key, t]);

  const shownName =
    (value && extra.find((one) => one.kind === value.kind)?.label) ||
    current?.label ||
    (value?.kind === "CALENDAR" && made?.id === value.calendarId ? made?.name : null) ||
    fallbackLabel ||
    null;
  // Closed, the field holds one option, the current one: in the list a region is under its country, without a flag.
  const closed: ComboboxOption[] = asking
    ? [{ value: ASKING, label: t("pickRegion"), icon: <CalendarMark calendar={{ icon: null, countryCode: asking }} /> }]
    : current && shownName
      ? [{ value: current.key, label: shownName, icon: current.mark }]
      : [];

  const change = (next: boolean) => {
    if (!next && staysOpen.current) {
      staysOpen.current = false;
      return;
    }
    if (next && !open) {
      const country = value?.kind === "COUNTRY" || value?.kind === "CALENDAR" ? current?.key.split("/") : undefined;
      setOpened(asking ? [asking] : country?.length === 2 ? [country[0]] : []);
    }
    setOpen(next);
  };

  const pick = (picked: string | null) => {
    if (!picked) return;
    if (picked.startsWith(REGIONS)) {
      const code = picked.slice(REGIONS.length);
      staysOpen.current = true;
      setOpened((before) => (before.includes(code) ? before.filter((one) => one !== code) : [...before, code]));
      return;
    }
    const choice = byValue.get(picked);
    if (choice && picked !== current?.key) onChange(choice);
  };

  return (
    <>
      <Combobox
        id={id}
        aria-label={label}
        aria-labelledby={labelledBy}
        options={open ? options : closed}
        value={open ? (current?.key ?? null) : (closed[0]?.value ?? null)}
        onChange={pick}
        clearable={false}
        open={open}
        onOpenChange={change}
        onQueryChange={setQuery}
        startAt={asking ? placeKey(asking, null) : undefined}
        placeholder={placeholder}
        disabled={disabled}
        invalid={invalid}
        listState={
          choices.isLoading ? (
            <div className="flex justify-center py-6"><NodRing size="md" /></div>
          ) : choices.isError ? (
            <div role="alert" className="flex flex-col items-center gap-1 px-3 py-5 text-center text-body text-secondary">
              <span>{t("loadError")}</span>
              <Button
                type="button"
                variant="link"
                size="sm"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => void choices.refetch()}
              >
                {tCommon("actions.retry")}
              </Button>
            </div>
          ) : undefined
        }
        footer={canMake ? {
          label: t("makeOwn"),
          icon: <Icon icon={PlusSignIcon} className="size-[18px]" />,
          accent: true,
          onSelect: () => setMaking(true),
        } : null}
        className={cn(
          asking && !open && "border-status-pending-fill hover:border-status-pending-fill [&_input]:text-tertiary",
          className,
        )}
      />
      {making && (
        <CreateCalendarDialog
          open
          onOpenChange={setMaking}
          onCreated={(calendarId, name) => {
            setMade({ id: calendarId, name });
            setMaking(false);
            onChange({ kind: "CALENDAR", calendarId });
          }}
        />
      )}
    </>
  );
};
