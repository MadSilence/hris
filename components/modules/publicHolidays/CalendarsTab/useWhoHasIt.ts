"use client";

import { useTranslations } from "next-intl";
import { useDisplayLocale } from "@/lib/date";
import { listInSentence } from "@/lib/listInSentence";
import type { CalendarGiver, HolidayWay } from "@/models/publicHolidays/holidayCalendars";

/** An office named "Vilnius office" is not called "Vilnius office office". */
const saysOffice = (name: string) => /\boffices?\b/i.test(name);

/** The line under a calendar's name: whose calendar it is, by the way the company gives calendars out. */
export const useWhoHasIt = (way: HolidayWay | null | undefined) => {
  const t = useTranslations("holidays.calendars");
  const locale = useDisplayLocale();
  const join = (parts: string[]) => listInSentence(parts, "conjunction", locale);

  return (givers: CalendarGiver[]): string => {
    const parts: string[] = [];
    // The first word of the line is the only one with a capital.
    const first = () => (parts.length === 0 ? "yes" : "no");
    const named = (by: CalendarGiver["by"]) =>
      givers.filter((giver) => giver.by === by).flatMap((giver) => giver.name ?? []);

    const offices = named("OFFICE");
    const plain = offices.filter((name) => !saysOffice(name));
    parts.push(...offices.filter(saysOffice));
    if (plain.length > 0) parts.push(t("offices", { count: plain.length, names: join(plain) }));
    parts.push(...named("TEAM"), ...named("EMPLOYMENT_TYPE"));
    const countries = named("COUNTRY");
    if (countries.length > 0) parts.push(t("liveIn", { first: first(), name: join(countries) }));

    if (givers.some((giver) => giver.by === "COMPANY")) {
      if (way === "BY_OFFICE") parts.push(t("withoutOffice", { first: first() }));
      else if (way === "BY_COUNTRY") parts.push(t("withoutAddress", { first: first() }));
      else if (way === "MIX" && parts.length > 0) parts.push(t("everyoneElse", { first: first() }));
      else parts.push(t("everyone"));
    }
    const byHand = givers.filter((giver) => giver.by === null).reduce((sum, giver) => sum + giver.people, 0);
    if (byHand > 0) {
      if (parts.length === 0) return t("pickedByPerson");
      parts.push(t("pickedToo", { count: byHand }));
    }
    return parts.length > 0 ? join(parts) : t("nobody");
  };
};
