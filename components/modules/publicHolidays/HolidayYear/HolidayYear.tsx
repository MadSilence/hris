"use client";

import { useMemo, useState, type FC, type MouseEvent, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { cn } from "@/lib/cn";
import {
  dateToISO,
  formatLongDate,
  formatShortDate,
  nonWorkingDayTest,
  useDateStyle,
  useDisplayLanguage,
  useDisplayLocale,
  useWeekStartsOn,
} from "@/lib/date";
import { datesOf, dayMonthRange } from "./spans";

/** One stretch of days off, by the dates people are off. */
export type YearDay = {
  id: string;
  name: string;
  from: string;
  to: string;
  half: boolean;
  companyDay: boolean;
  /** The holiday's own date, when the day off was moved away from it. */
  movedFrom?: string;
};

export type HolidayYearProps = {
  year: number;
  days: YearDay[];
  /** Dates to point at: ringed wherever they are days off. */
  marked?: string[];
  /** ISO weekday names people do not work, e.g. `SATURDAY`. */
  daysOffWeek?: string[];
  /** Pressing a day; without it the year is only read. */
  onDayClick?: (date: string) => void;
  /** Buttons in the corner of a day's card. The card is reached by pointer only, so pressing the day must do as much. */
  cardActions?: (day: YearDay) => ReactNode;
};

type Look = "holiday" | "weekend" | "half" | "company";

const LOOKS: Record<Look, string> = {
  holiday: "bg-accent text-on-accent",
  weekend: "bg-accent-muted text-accent-text",
  half: "border border-accent bg-linear-to-t from-accent-muted from-50% to-card to-50% text-accent-text",
  company: "border border-accent bg-card text-accent-text",
};

const LEGEND = { holiday: "dayOff", weekend: "onWeekend", half: "halfDay", company: "companyDay" } as const;

const lookOf = (days: YearDay[], weekend: boolean): Look => {
  if (weekend) return "weekend";
  if (days.every((d) => d.companyDay)) return "company";
  return days.some((d) => !d.companyDay && !d.half) ? "holiday" : "half";
};

/** Twelve months with the holidays tinted; pointing at a day shows its name and date. */
export const HolidayYear: FC<HolidayYearProps> = ({ year, days, marked, daysOffWeek, onDayClick, cardActions }) => {
  const t = useTranslations("holidays.year");
  const locale = useDisplayLocale();
  const weekStartsOn = useWeekStartsOn();

  const byDate = useMemo(() => {
    const map = new Map<string, YearDay[]>();
    for (const day of days) {
      for (const date of datesOf(day.from, day.to)) map.set(date, [...(map.get(date) ?? []), day]);
    }
    // A holiday names the day before a company day off does.
    for (const list of map.values()) list.sort((a, b) => Number(a.companyDay) - Number(b.companyDay));
    return map;
  }, [days]);

  const isWeekend = useMemo(() => {
    if (!daysOffWeek) return nonWorkingDayTest();
    const off = new Set(daysOffWeek);
    return (d: Date) => off.has(WEEKDAYS[d.getDay()]);
  }, [daysOffWeek]);

  const ringed = useMemo(() => new Set(marked), [marked]);

  const looks: Look[] = [];
  if (days.length === 0 || days.some((d) => !d.companyDay && !d.half)) looks.push("holiday");
  if (days.some((d) => !d.companyDay && d.half)) looks.push("half");
  looks.push("weekend");
  if (days.some((d) => d.companyDay)) looks.push("company");

  return (
    <div>
      <div className="grid grid-cols-1 gap-x-10 gap-y-6 px-[34px] py-6 @min-[480px]/page:grid-cols-2 @min-[720px]/page:grid-cols-3 @min-[960px]/page:grid-cols-4">
        {Array.from({ length: 12 }, (_, month) => (
          <Month
            key={month}
            year={year}
            month={month}
            locale={locale}
            weekStartsOn={weekStartsOn}
            byDate={byDate}
            ringed={ringed}
            isWeekend={isWeekend}
            onDayClick={onDayClick}
            cardActions={cardActions}
          />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-2 border-t border-divider px-[30px] py-4 text-label font-normal text-tertiary">
        {looks.map((look) => (
          <li key={look} className="flex items-center gap-2">
            <span aria-hidden className={cn("size-3.5 rounded-pill", LOOKS[look])} />
            {t(`legend.${LEGEND[look]}`)}
          </li>
        ))}
      </ul>
    </div>
  );
};

const WEEKDAYS = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

const weeksOf = (year: number, month: number, weekStartsOn: number): (Date | null)[][] => {
  const lead = (new Date(year, month, 1).getDay() - weekStartsOn + 7) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: count }, (_, i) => new Date(year, month, i + 1)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
};

type MonthProps = Pick<HolidayYearProps, "year" | "onDayClick" | "cardActions"> & {
  month: number;
  locale: string | undefined;
  weekStartsOn: number;
  byDate: Map<string, YearDay[]>;
  ringed: ReadonlySet<string>;
  isWeekend: (d: Date) => boolean;
};

const Month: FC<MonthProps> = ({ year, month, locale, weekStartsOn, byDate, ringed, isWeekend, onDayClick, cardActions }) => {
  const name = new Intl.DateTimeFormat(locale, { month: "long" }).format(new Date(year, month, 1));
  const narrow = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  const long = new Intl.DateTimeFormat(locale, { weekday: "long" });
  // 2 January 2000 is a Sunday.
  const heads = Array.from({ length: 7 }, (_, i) => new Date(2000, 0, 2 + ((weekStartsOn + i) % 7)));

  return (
    <table className="w-full table-fixed border-collapse self-start">
      <caption className="pb-1.5 text-left text-card-title text-primary">{name}</caption>
      <thead>
        <tr>
          {heads.map((d) => (
            <th key={d.getDay()} scope="col" abbr={long.format(d)} className="h-[22px] p-0 text-hint font-normal text-tertiary">
              {narrow.format(d)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeksOf(year, month, weekStartsOn).map((week, w) => (
          <tr key={w}>
            {week.map((date, i) => (
              <td key={i} className="h-[22px] p-0 text-center text-hint">
                {date && (
                  <Day
                    date={date}
                    days={byDate.get(dateToISO(date))}
                    ringed={ringed.has(dateToISO(date))}
                    weekend={isWeekend(date)}
                    onDayClick={onDayClick}
                    cardActions={cardActions}
                  />
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

const CIRCLE = "mx-auto flex size-[22px] items-center justify-center rounded-pill";
const FOCUS = "outline-none focus-visible:shadow-focus";

type DayProps = Pick<HolidayYearProps, "onDayClick" | "cardActions"> & { date: Date; days?: YearDay[]; ringed: boolean; weekend: boolean };

const Day: FC<DayProps> = ({ date, days, ringed, weekend, onDayClick, cardActions }) => {
  const language = useDisplayLanguage();
  const dateStyle = useDateStyle();
  const iso = dateToISO(date);
  const number = date.getDate();
  if (days) {
    return <DayOff iso={iso} number={number} days={days} ringed={ringed} weekend={weekend} onDayClick={onDayClick} cardActions={cardActions} />;
  }

  const tone = weekend ? "text-disabled" : "text-secondary";
  if (!onDayClick) return <span className={cn(CIRCLE, tone)}>{number}</span>;
  return (
    <button
      type="button"
      // Three hundred stops for Tab would bury the holidays; the page's add button does the same from the keyboard.
      tabIndex={-1}
      aria-label={formatLongDate(date, { language, dateStyle })}
      onClick={() => onDayClick(iso)}
      className={cn(CIRCLE, FOCUS, tone, "cursor-pointer hover:bg-mist hover:text-primary")}
    >
      {number}
    </button>
  );
};

type DayOffProps = Pick<HolidayYearProps, "onDayClick" | "cardActions"> & {
  iso: string;
  number: number;
  days: YearDay[];
  ringed: boolean;
  weekend: boolean;
};

const DayOff: FC<DayOffProps> = ({ iso, number, days, ringed, weekend, onDayClick, cardActions }) => {
  const [open, setOpen] = useState(false);
  const describe = useDescribeDay();

  const press = (e: MouseEvent) => {
    if (onDayClick) return onDayClick(iso);
    // A finger cannot point, so on a year that is only read a tap opens the card and must not close it at once.
    e.preventDefault();
    setOpen(true);
  };

  return (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={days.map((d) => `${d.name}, ${describe(d).when}`).join("; ")}
          onClick={press}
          className={cn(
            CIRCLE,
            FOCUS,
            LOOKS[lookOf(days, weekend)],
            "font-semibold",
            ringed && "ring-2 ring-accent ring-offset-2 ring-offset-card",
            onDayClick ? "cursor-pointer" : "cursor-default",
          )}
        >
          {number}
        </button>
      </TooltipTrigger>
      <TooltipContent className="w-[290px] max-w-[290px] p-4.5 text-body" onClick={() => setOpen(false)}>
        <div className="flex flex-col gap-3">
          {days.map((day) => {
            const { when, moved } = describe(day);
            return (
              <div key={day.id} className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-card-title text-primary">{day.name}</p>
                  <p className="text-label font-normal text-secondary">{when}</p>
                  {moved && <p className="mt-0.5 text-hint text-tertiary">{moved}</p>}
                </div>
                {cardActions?.(day)}
              </div>
            );
          })}
        </div>
      </TooltipContent>
    </Tooltip>
  );
};

/** "Thursday, 24 June · Full day", and where the day was moved from. */
export const useDescribeDay = () => {
  const t = useTranslations("holidays.year");
  const language = useDisplayLanguage();
  const dateStyle = useDateStyle();

  return (day: YearDay): { when: string; moved: string | null } => {
    const count = datesOf(day.from, day.to).length;
    const date =
      count > 1
        ? dayMonthRange(day.from, day.to, { language, dateStyle })
        : formatLongDate(day.from, { weekday: true, hideYear: true, language, dateStyle });
    const length = day.half ? t("length.half") : count > 1 ? t("length.days", { count }) : t("length.full");
    return {
      when: `${date} · ${length}`,
      moved: day.movedFrom
        ? t("movedFrom", { date: formatShortDate(day.movedFrom, { weekday: true, hideYear: true, language, dateStyle }) })
        : null,
    };
  };
};
