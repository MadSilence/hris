"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { useCalendarChoices, useHolidayMutation } from "@/components/modules/publicHolidays/data";
import { CalendarMark } from "@/components/modules/publicHolidays/CalendarMark";
import { useOffice } from "@/components/modules/settings/modules/office/hooks/useOffice";
import { useDisplayLocale } from "@/lib/date";
import { showError } from "@/lib/errors/errorToast";
import { ListRow, ListRowSkeleton } from "./ListRow";
import { Note } from "./Note";
import { suggestCountries } from "./suggestions";

/** What stands in the list when every calendar is gone: the ones that fit the company, one press away. */
export const NoCalendars: FC = () => {
  const t = useTranslations("holidays.calendars");
  const tCommon = useTranslations("common");
  const locale = useDisplayLocale();
  const choices = useCalendarChoices();
  // Without the offices the company's own country is still offered.
  const offices = useOffice();
  const add = useHolidayMutation("addCountryCalendarsAction");

  if (choices.isPending || offices.isPending) return <ListRowSkeleton />;
  const fitting = choices.data ? suggestCountries(choices.data, offices.data ?? []) : [];
  if (!choices.data || fitting.length === 0) return <Note>{t("noneFit")}</Note>;

  const adding = (codes: string[]) => () => add.mutate([codes.map((countryCode) => ({ countryCode }))], { onError: showError });
  const running = add.isPending ? add.variables[0].map((place) => place.countryCode) : [];
  const list = (parts: string[]) => new Intl.ListFormat(locale, { type: "unit", style: "short" }).format(parts);
  const hasOffices = fitting.some((one) => one.offices.length > 0);
  const year = String(choices.data.year);

  return (
    <>
      {hasOffices && (
        <Note
          action={fitting.length > 1 && (
            <Button
              type="button"
              size="sm"
              disabled={add.isPending}
              loading={running.length > 1}
              onClick={adding(fitting.map((one) => one.country.code))}
            >
              {t("addAll", { count: fitting.length })}
            </Button>
          )}
        >
          {t("allRemoved")}
        </Note>
      )}
      {fitting.map(({ country, companys, offices: names }) => (
        <ListRow
          key={country.code}
          mark={<CalendarMark calendar={{ icon: null, countryCode: country.code }} size={32} />}
          title={country.name}
          about={hasOffices
            ? list([
                ...(companys ? [t("companyCountry")] : []),
                ...names.map((name) => (/\boffice\b/i.test(name) ? name : t("offices", { count: 1, names: name }))),
              ])
            : t("startWithCountry")}
          figures={hasOffices
            ? [{ value: country.holidays, label: t("holidaysIn", { count: country.holidays, year }) }]
            : []}
          action={
            <Button
              type="button"
              size={hasOffices ? "sm" : "md"}
              variant={hasOffices ? "secondary" : "primary"}
              glyph="add"
              aria-label={t("addOne", { name: country.name })}
              disabled={add.isPending}
              loading={running.length === 1 && running[0] === country.code}
              onClick={adding([country.code])}
            >
              {tCommon("actions.add")}
            </Button>
          }
        />
      ))}
    </>
  );
};
