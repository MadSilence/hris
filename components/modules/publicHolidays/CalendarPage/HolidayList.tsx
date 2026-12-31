"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { Delete02Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { dayMonthRange, useDescribeDay, type YearDay } from "@/components/modules/publicHolidays/HolidayYear";
import { cn } from "@/lib/cn";
import { formatLongDate, isoToDate, useDateStyle, useDisplayLanguage, useDisplayLocale, daysOfSpan } from "@/lib/date";
import { isDayOff } from "./yearOfHolidays";

const ROW = "grid min-w-[680px] grid-cols-[170px_minmax(0,1fr)_170px_110px_72px] items-center gap-x-4 border-t border-divider px-[34px]";

/** The year's holidays, one a row. Without `onEdit` they are only read. */
export const HolidayList: FC<{
  days: YearDay[];
  daysOffWeek: string[];
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}> = ({ days, daysOffWeek, onEdit, onDelete }) => {
  const t = useTranslations("holidays.holidays");
  const tYear = useTranslations("holidays.year");
  const locale = useDisplayLocale();
  const language = useDisplayLanguage();
  const dateStyle = useDateStyle();
  const describe = useDescribeDay();
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "long" });

  return (
    <div role="table" aria-label={t("view.list")} className="overflow-x-auto">
      <div role="row" className={cn(ROW, "h-10 text-hint text-tertiary")}>
        {(["date", "holiday", "day", "length"] as const).map((column) => (
          <span key={column} role="columnheader">{t(`list.${column}`)}</span>
        ))}
      </div>
      {[...days].sort((a, b) => a.from.localeCompare(b.from)).map((day) => {
        const dates = daysOfSpan(day.from, day.to);
        const several = dates.length > 1;
        const { moved } = describe(day);
        return (
          <div
            key={day.id}
            role="row"
            className={cn(ROW, "group relative min-h-[46px] py-2 text-body text-primary", onEdit && "hover:bg-accent-subtle")}
          >
            <span role="cell">
              {several
                ? dayMonthRange(day.from, day.to, { language, dateStyle })
                : formatLongDate(day.from, { hideYear: true, language, dateStyle })}
            </span>
            <span role="cell" className="min-w-0 break-words">
              {onEdit ? (
                <button
                  type="button"
                  onClick={() => onEdit(day.id)}
                  className="cursor-pointer text-left outline-none after:absolute after:inset-0 focus-visible:after:shadow-focus"
                >
                  {day.name}
                </button>
              ) : (
                day.name
              )}
              {moved && <span className="block text-hint text-tertiary">{moved}</span>}
            </span>
            <span
              role="cell"
              className={cn(dates.every((date) => isDayOff(date, daysOffWeek)) && "text-disabled")}
            >
              {several
                ? `${weekday.format(isoToDate(day.from))} – ${weekday.format(isoToDate(day.to))}`
                : weekday.format(isoToDate(day.from))}
            </span>
            <span role="cell" className="text-secondary">
              {day.half ? tYear("length.half") : several ? tYear("length.days", { count: dates.length }) : tYear("length.full")}
            </span>
            {onEdit && onDelete && (
              <span
                role="cell"
                className="relative flex justify-end opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100"
              >
                <DayActions day={day} onEdit={onEdit} onDelete={onDelete} />
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** The pencil and the red bin of one holiday, on its row and on its card. */
export const DayActions: FC<{ day: YearDay; onEdit: (id: string) => void; onDelete: (id: string) => void }> = ({ day, onEdit, onDelete }) => {
  const t = useTranslations("holidays.holidays");
  const button = "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-control outline-none focus-visible:shadow-focus hover:bg-mist";
  return (
    <span className="flex shrink-0 items-center">
      <button type="button" aria-label={t("edit", { name: day.name })} onClick={() => onEdit(day.id)} className={cn(button, "text-secondary hover:text-primary")}>
        <Icon icon={PencilEdit02Icon} size="sm" />
      </button>
      <button type="button" aria-label={t("delete", { name: day.name })} onClick={() => onDelete(day.id)} className={cn(button, "text-danger-text")}>
        <Icon icon={Delete02Icon} size="sm" />
      </button>
    </span>
  );
};
