"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Building06Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { CompanyDayDialog, countDays } from "@/components/modules/publicHolidays/CompanyDaysOff";
import { useShortDates } from "@/lib/date";
import type { CompanyDaysOffYear } from "@/models/publicHolidays/holidayCalendars";
import { ListRow } from "./ListRow";

/** Company days off, the first line of the list: an invitation until there is one. */
export const CompanyDaysRow: FC<{ data: CompanyDaysOffYear }> = ({ data }) => {
  const t = useTranslations("holidays.companyDays");
  const tList = useTranslations("holidays.calendars");
  const dates = useShortDates();
  const [adding, setAdding] = useState(false);
  const { total } = countDays(data.days, data.year);
  const mark = (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-accent-subtle text-accent-text">
      <Icon icon={Building06Icon} className="size-[18px]" />
    </span>
  );
  // The window stays mounted while the list behind it re-reads and the row turns from the empty one into the filled one.
  const dialog = adding && (
    <CompanyDayDialog year={data.year} people={data.people} onClose={() => setAdding(false)} />
  );

  if (data.days.length === 0 && !data.next) {
    return (
      <>
        <ListRow
          mark={mark}
          title={t("title")}
          about={t("emptyLine")}
          action={<Button type="button" variant="secondary" glyph="add" onClick={() => setAdding(true)}>{t("add")}</Button>}
        />
        {dialog}
      </>
    );
  }
  return (
    <>
      <ListRow
        mark={mark}
        title={t("title")}
        about={t("filledLine")}
        href="/settings/time/public-holidays/company-days-off"
        figures={[
          { value: total, label: t("daysIn", { count: total, year: String(data.year) }) },
          { value: data.people, label: tList("people", { count: data.people }) },
          data.next && { value: dates.date(data.next.from, { weekday: true, hideYear: true }), label: t("next") },
        ]}
      />
      {dialog}
    </>
  );
};
