"use client";

import { errorCodes } from "@/lib/errors/codes";
import { useId, useMemo, useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { PencilEdit02Icon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { InlineAlert } from "@/components/desact/alert";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { CalendarMark } from "@/components/modules/publicHolidays/CalendarMark";
import { useCalendarChoices, useHolidayMutation } from "@/components/modules/publicHolidays/data";
import { Combobox } from "@/components/ui/Combobox";
import { ConfirmCancelModal, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { ScrollFade } from "@/components/ui/ScrollFade";
import { cn } from "@/lib/cn";
import type { CalendarChoices, CountryOption } from "@/models/publicHolidays/holidayCalendars";
import { allAdded, findCountries, NATIONAL, placesOf, setRegions, toggleCountry, type Picks } from "./picks";
import { ActionError } from "@/lib/errors/ActionError";

export type AddCalendarsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Opens "Make your own calendar" in place of this window. */
  onMakeOwn: () => void;
};

/** Adds the calendars of several countries or regions at once. */
export const AddCalendarsDialog: FC<AddCalendarsDialogProps> = ({ open, onOpenChange, onMakeOwn }) =>
  open ? <Window onClose={() => onOpenChange(false)} onMakeOwn={onMakeOwn} /> : null;

const SOURCE_DOWN: readonly string[] = [errorCodes.publicHolidayTemplate.PUBLIC_HOLIDAY_TEMPLATE_YEAR_NOT_SUPPORTED, errorCodes.publicHolidayTemplate.PUBLIC_HOLIDAY_TEMPLATE_PREVIEW_FAILED, errorCodes.publicHolidayTemplate.PUBLIC_HOLIDAY_TEMPLATE_IMPORT_FAILED];

const Window: FC<{ onClose: () => void; onMakeOwn: () => void }> = ({ onClose, onMakeOwn }) => {
  const t = useTranslations("holidays.add");
  const tCommon = useTranslations("common");
  const choices = useCalendarChoices();
  const add = useHolidayMutation("addCountryCalendarsAction");
  const [query, setQuery] = useState("");
  const [picks, setPicks] = useState<Picks>({});
  const places = placesOf(picks);
  const refused = add.error as ActionError | null;

  const change = (next: Picks) => {
    setPicks(next);
    add.reset();
  };
  const submit = async () => {
    if (places.length === 0 || add.isPending) return;
    try {
      await add.mutateAsync([places]);
      onClose();
    } catch {
      // Shown in the window from the mutation's error.
    }
  };
  const { requestClose, confirmProps } = useConfirmDiscard({
    dirty: places.length > 0,
    changes: places.length,
    busy: add.isPending,
    onClose,
    onSave: () => void submit(),
  });

  const picked = Object.keys(picks);
  // The server does not say which of several countries failed, so one is named only when it was the only one.
  const failed = refused && SOURCE_DOWN.includes(refused.code ?? "") && picked.length === 1
    ? choices.data?.countries.find((country) => country.code === picked[0])
    : undefined;

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && requestClose()}>
        <DialogContent frame="simple" aria-describedby={undefined} className="flex flex-col overflow-hidden p-0 sm:max-w-[560px]">
          <div className="flex flex-col gap-4 px-8 pt-8 pb-3">
            <DialogTitle>{t("title")}</DialogTitle>
            <div className="relative">
              <Icon icon={Search01Icon} size="sm" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-tertiary" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("find")}
                aria-label={t("find")}
                className="pl-9"
                autoFocus
              />
            </div>
            {refused && (
              <InlineAlert tone="declined">
                {failed ? t("sourceDown", { country: failed.name }) : refused.message}
              </InlineAlert>
            )}
          </div>
          <ScrollFade className="h-[420px] min-h-0 px-5 pb-4">
            {choices.isError ? (
              <ErrorState compact error={choices.error} onRetry={() => void choices.refetch()} />
            ) : choices.data ? (
              <Countries choices={choices.data} query={query} picks={picks} onChange={change} disabled={add.isPending} />
            ) : (
              <div role="status" aria-label={tCommon("states.loadingShort")} className="flex flex-col gap-1 pt-2">
                {[0, 1, 2, 3, 4, 5].map((row) => (
                  <div key={row} className="flex h-[52px] items-center gap-3 px-3">
                    <span className="shimmer size-6 rounded-pill bg-mist" />
                    <span className="shimmer h-[18px] w-2/5 rounded-control bg-mist" />
                  </div>
                ))}
              </div>
            )}
          </ScrollFade>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-divider px-8 py-5">
            <Button
              type="button"
              variant="secondary"
              disabled={add.isPending}
              onClick={() => {
                onClose();
                onMakeOwn();
              }}
            >
              <Icon icon={PencilEdit02Icon} size="sm" />
              {t("makeOwn")}
            </Button>
            <div className="flex items-center gap-2">
              <DialogCancel onClick={requestClose} disabled={add.isPending} />
              <Button type="button" onClick={() => void submit()} loading={add.isPending} disabled={places.length === 0}>
                {refused ? tCommon("actions.retry") : t("submit", { count: places.length })}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal {...confirmProps} />
    </>
  );
};

type ListProps = { picks: Picks; onChange: (picks: Picks) => void; disabled?: boolean };

const Countries: FC<ListProps & { choices: CalendarChoices; query: string }> = ({ choices, query, ...list }) => {
  const t = useTranslations("holidays.add");
  const tCommon = useTranslations("common");
  const { live, rest } = useMemo(() => findCountries(choices.countries, query), [choices.countries, query]);
  if (live.length + rest.length === 0) {
    return <NoResults variant="panel" title={tCommon("emptyState.nothingCalled", { query: query.trim() })} />;
  }
  return (
    <>
      <Group title={t("whereLive")} countries={live} {...list} />
      <Group title={t("allCountries")} countries={rest} {...list} />
    </>
  );
};

const Group: FC<ListProps & { title: string; countries: CountryOption[] }> = ({ title, countries, ...list }) => {
  const id = useId();
  if (countries.length === 0) return null;
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-0.5">
      <p id={id} className="px-3 pt-3 pb-1 text-hint font-medium text-tertiary">{title}</p>
      {countries.map((country) => <Country key={country.code} country={country} {...list} />)}
    </div>
  );
};

const Country: FC<ListProps & { country: CountryOption }> = ({ country, picks, onChange, disabled }) => {
  const t = useTranslations("holidays.add");
  const chosen = picks[country.code];
  const on = chosen !== undefined;
  const added = allAdded(country);
  const regions = chosen?.filter((code) => code !== NATIONAL).length ?? 0;
  const line = added
    ? t("added")
    : regions > 0
      ? t("regions", { count: regions })
      : country.people > 0
        ? t("peopleAndHolidays", { people: country.people, holidays: country.holidays })
        : country.regions.length > 0
          ? t("holidaysAndRegional", { count: country.holidays })
          : t("holidays", { count: country.holidays });

  return (
    <div className={cn("rounded-popover", on && "bg-accent-subtle")}>
      <button
        type="button"
        role="checkbox"
        aria-checked={on}
        aria-label={country.name}
        disabled={disabled || added}
        onClick={() => onChange(toggleCountry(picks, country))}
        className={cn(
          "flex min-h-[52px] w-full items-center gap-3 rounded-popover px-3 py-2 text-left outline-none focus-visible:shadow-focus",
          !on && !added && "hover:bg-subtle",
        )}
      >
        <CalendarMark calendar={{ icon: null, countryCode: country.code }} size={24} />
        <span className={cn("min-w-0 flex-1 text-record font-medium break-words", added ? "text-tertiary" : "text-primary")}>
          {country.name}
        </span>
        <span className="shrink-0 text-label font-normal text-tertiary">{line}</span>
        <Icon icon={Tick02Icon} className={cn("size-[18px] shrink-0 text-accent-text", !on && "invisible")} />
      </button>
      {on && country.regions.length > 0 && (
        <div className="px-3 pb-3 pl-12">
          <Combobox
            multiple
            chips
            aria-label={t("regionsOf", { country: country.name })}
            options={[
              {
                value: NATIONAL,
                label: t("national"),
                hint: country.added ? t("added") : t("holidays", { count: country.holidays }),
                disabled: country.added,
              },
              ...country.regions.map((region) => ({
                value: region.code,
                label: region.name,
                hint: region.added ? t("added") : t("holidays", { count: region.holidays }),
                disabled: region.added,
              })),
            ]}
            value={chosen}
            onChange={(next) => onChange(setRegions(picks, country.code, next))}
            disabled={disabled}
          />
        </div>
      )}
    </div>
  );
};
