"use client";

import { useCallback, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Location01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { useCalendarChoices, useHolidayCalendars } from "@/components/modules/publicHolidays/data";
import { CalendarMark } from "@/components/modules/publicHolidays/CalendarMark";
import type { CalendarChoice } from "@/models/publicHolidays/holidayCalendars";

export type ReadChoice = {
  /** The same for two choices that give the same calendar, whether it is named by its id or by its country. */
  key: string;
  /** `null` while the calendar is not known: still loading, or gone. */
  label: string | null;
  mark: ReactNode;
  /** Holidays of the company's year, and the next one; missing where the server does not say. */
  holidays?: number;
  next?: string | null;
};

export const placeKey = (countryCode: string, regionCode?: string | null) =>
  regionCode ? `${countryCode}/${regionCode}` : countryCode;
export const ownKey = (calendarId: string) => `own:${calendarId}`;

/** Reads a choice: its name, its picture, and a key to compare it by. */
export const useCalendarReader = () => {
  const t = useTranslations("holidays.field");
  const choices = useCalendarChoices().data;
  const calendars = useHolidayCalendars().data;

  return useCallback(
    (choice: CalendarChoice): ReadChoice => {
      const place = (countryCode: string, regionCode: string | null): ReadChoice => {
        const country = choices?.countries.find((one) => one.code === countryCode);
        const region = country?.regions.find((one) => one.code === regionCode);
        const stored = calendars?.find(
          (one) => one.official && one.countryCode === countryCode && (one.regionCode ?? null) === regionCode,
        );
        const listed = !country || (regionCode && !region)
          ? null
          : region ? t("region", { country: country.name, region: region.name }) : country.name;
        return {
          key: placeKey(countryCode, regionCode),
          label: listed ?? stored?.name ?? null,
          mark: <CalendarMark calendar={{ icon: null, countryCode }} />,
          holidays: stored?.holidayCount ?? region?.holidays ?? country?.holidays,
          next: stored?.next?.date ?? null,
        };
      };

      switch (choice.kind) {
        case "COUNTRY":
          return place(choice.countryCode ?? "", choice.regionCode ?? null);
        case "CALENDAR": {
          const id = choice.calendarId ?? "";
          const stored = calendars?.find((one) => one.id === id);
          if (stored?.official && stored.countryCode) return place(stored.countryCode, stored.regionCode ?? null);
          const own = stored ?? choices?.own.find((one) => one.id === id);
          return {
            key: ownKey(id),
            label: own?.name ?? null,
            mark: own ? <CalendarMark calendar={own} /> : null,
            holidays: stored?.holidayCount,
            next: stored?.next?.date ?? null,
          };
        }
        case "COMPANY_CALENDAR": {
          const company = calendars?.find((one) => one.companyDefault);
          return {
            key: choice.kind,
            label: t("companyCalendar"),
            mark: company ? <CalendarMark calendar={company} /> : null,
          };
        }
        case "COUNTRY_THEY_LIVE_IN":
          return {
            key: choice.kind,
            label: t("countryTheyLiveIn"),
            mark: <Icon icon={Location01Icon} className="size-[18px]" />,
          };
        case "NO_HOLIDAYS":
          return { key: choice.kind, label: t("noHolidays"), mark: null };
        case "USUAL":
          return { key: choice.kind, label: t("usual"), mark: null };
      }
    },
    [choices, calendars, t],
  );
};
