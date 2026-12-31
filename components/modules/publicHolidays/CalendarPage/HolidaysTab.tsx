"use client";

import { useMemo, useState, type FC, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Calendar03Icon, LeftToRightListBulletIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { SettingsSheet } from "@/components/modules/settings/shared/SettingsSheet";
import { useCalendarHolidays, useHolidayMutation } from "@/components/modules/publicHolidays/data";
import { HolidayYear, YearStepper, type YearDay } from "@/components/modules/publicHolidays/HolidayYear";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { formatShortDate, parseMoment, useDateStyle, useDisplayLanguage } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import type { PublicHoliday } from "@/models/publicHolidays/holiday";
import type { HolidayCalendar } from "@/models/publicHolidays/holidayCalendars";
import type { HolidayChange } from "./holidayChange";
import { DayActions, HolidayList } from "./HolidayList";
import { toYearDay, totalsOf, useDaysOffWeek } from "./yearOfHolidays";

/** The years the server keeps holidays for. */
const FIRST_YEAR = 1900;
const LAST_YEAR = 2100;

const NONE: PublicHoliday[] = [];

export const HolidaysTab: FC<{
  calendar: HolidayCalendar;
  /** What the update this page was opened from said: a strip over the year, its days ringed. */
  change?: HolidayChange | null;
  year: number;
  onYear: (year: number) => void;
  onAdd: (date: string) => void;
  onEdit: (holiday: PublicHoliday) => void;
  onDelete: (holiday: PublicHoliday) => void;
}> = ({ calendar, change = null, year, onYear, onAdd, onEdit, onDelete }) => {
  const t = useTranslations("holidays.holidays");
  const tCommon = useTranslations("common");
  const [view, setView] = useState<"calendar" | "list">("calendar");
  const daysOffWeek = useDaysOffWeek();
  const query = useCalendarHolidays(calendar.id, year);
  const holidays = query.data ?? NONE;
  const days = useMemo(() => holidays.map(toYearDay), [holidays]);

  const ended = year < calendar.year;
  const editable = !calendar.official && !ended;
  const empty = query.data !== undefined && days.length === 0;
  const before = useCalendarHolidays(calendar.id, year - 1, empty && editable);
  const copy = useHolidayMutation("copyLastYearAction");

  const holidayOf = (id: string) => holidays.find((one) => one.id === id);
  const edit = (id: string) => {
    const holiday = holidayOf(id);
    if (holiday) onEdit(holiday);
  };
  const remove = (id: string) => {
    const holiday = holidayOf(id);
    if (holiday) onDelete(holiday);
  };
  const pressDay = (date: string) => {
    const day = days.find((one) => one.from <= date && date <= one.to);
    if (day) edit(day.id);
    else onAdd(date);
  };
  const stepTo = (next: number) => {
    copy.reset();
    onYear(next);
  };

  let note: ReactNode = null;
  if (calendar.official) {
    if (empty) note = <Note>{ended ? t("notes.none", { year: String(year) }) : t("notes.notAnnounced", { year: String(year) })}</Note>;
  } else if (ended) {
    note = <Note>{t("notes.ended", { year: String(year) })}</Note>;
  } else if (empty && !before.isLoading) {
    note = before.data?.length ? (
      <Note
        action={
          <Button type="button" size="sm" loading={copy.isPending} onClick={() => copy.mutate([calendar.id, year])}>
            {t("notes.copyFrom", { year: String(year - 1) })}
          </Button>
        }
      >
        {t("notes.emptyYear", { year: String(year) })}
      </Note>
    ) : (
      <Note>{year > calendar.year ? t("notes.emptyYear", { year: String(year) }) : t("notes.empty")}</Note>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-3">
      {change && <ChangeStrip change={change} />}
      {note ?? (days.length > 0 && <Totals calendar={calendar} year={year} days={days} daysOffWeek={daysOffWeek} />)}
      <SettingsSheet className="max-w-none overflow-hidden">
        <FormError message={copy.error ? messageForError(copy.error) : null} className="mx-[34px] my-3" />
        <div className="flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-[34px] py-3">
          <div className="-ml-2">
            <YearStepper year={year} onChange={stepTo} min={FIRST_YEAR} max={LAST_YEAR} />
          </div>
          <SegmentedControl<"calendar" | "list">
            size="pill"
            accent
            aria-label={t("view.label")}
            fill={false}
            value={view}
            onChange={setView}
            options={[
              { value: "calendar", label: <View icon={Calendar03Icon}>{t("view.calendar")}</View> },
              { value: "list", label: <View icon={LeftToRightListBulletIcon}>{t("view.list")}</View> },
            ]}
          />
        </div>
        {query.isError ? (
          <div className="border-t border-divider py-12">
            <ErrorState error={query.error} onRetry={() => void query.refetch()} />
          </div>
        ) : query.data === undefined ? (
          <div role="status" aria-label={tCommon("states.loadingShort")} className="grid grid-cols-2 gap-x-10 gap-y-6 border-t border-divider px-[34px] py-6 @min-[720px]/page:grid-cols-3 @min-[960px]/page:grid-cols-4">
            {Array.from({ length: 12 }, (_, month) => <span key={month} className="shimmer h-[160px] rounded-control bg-mist" />)}
          </div>
        ) : view === "list" ? (
          <HolidayList
            days={days}
            daysOffWeek={daysOffWeek}
            onEdit={editable ? edit : undefined}
            onDelete={editable ? remove : undefined}
          />
        ) : (
          <div className="border-t border-divider">
            <HolidayYear
              year={year}
              days={days}
              marked={change?.marked}
              daysOffWeek={daysOffWeek}
              onDayClick={editable ? pressDay : undefined}
              cardActions={editable ? (day) => <DayActions day={day} onEdit={edit} onDelete={remove} /> : undefined}
            />
          </div>
        )}
      </SettingsSheet>
    </div>
  );
};

const View: FC<{ icon: typeof Calendar03Icon; children: ReactNode }> = ({ icon, children }) => (
  <span className="flex items-center gap-1.5">
    <Icon icon={icon} size="sm" />
    {children}
  </span>
);

const ChangeStrip: FC<{ change: HolidayChange }> = ({ change }) => {
  const t = useTranslations("holidays.holidays.change");
  const language = useDisplayLanguage();
  const dateStyle = useDateStyle();
  const day = parseMoment(change.on);
  const today = day.toDateString() === new Date().toDateString();
  const { added, moved, removed, fewer, marked } = change;
  return (
    <div role="note" className="flex min-h-12 items-center gap-2.5 rounded-popover bg-accent-subtle px-4.5 py-3 text-body text-secondary">
      <Icon icon={Calendar03Icon} className="size-[18px] shrink-0 text-accent-text" />
      <p className="min-w-0" suppressHydrationWarning>
        {t.rich("text", {
          added, moved, removed, both: added + moved, fewer,
          marked: marked.length > 0 ? "yes" : "no",
          today: today ? "yes" : "no",
          date: formatShortDate(day, { language, dateStyle }),
          b: (chunks) => <b className="font-semibold text-primary">{chunks}</b>,
        })}
      </p>
    </div>
  );
};

/** What this year is, above it. */
const Note: FC<{ action?: ReactNode; children: ReactNode }> = ({ action, children }) => (
  <SettingsSheet role="note" className="flex min-h-14 max-w-none items-center gap-3 bg-accent-subtle px-[34px] py-[18px] text-body text-primary">
    <Icon icon={Calendar03Icon} className="size-[18px] shrink-0 text-accent-text" />
    <span className="min-w-0 flex-1">{children}</span>
    {action}
  </SettingsSheet>
);

const Totals: FC<{ calendar: HolidayCalendar; year: number; days: YearDay[]; daysOffWeek: string[] }> = ({ calendar, year, days, daysOffWeek }) => {
  const t = useTranslations("holidays.holidays.totals");
  const language = useDisplayLanguage();
  const dateStyle = useDateStyle();
  const { count, inDays, working, weekends } = totalsOf(days, daysOffWeek);
  const figures = [
    { value: count, label: t(inDays ? "days" : "holidays", { count, year: String(year) }) },
    { value: working, label: t("working", { count: working }) },
    { value: weekends, label: t("weekends", { count: weekends }) },
    ...(calendar.next
      ? [{
          value: formatShortDate(calendar.next.date, { weekday: true, hideYear: true, language, dateStyle }),
          label: t("next", { name: calendar.next.name }),
        }]
      : []),
  ];
  return (
    <SettingsSheet
      role="group"
      aria-label={t("label")}
      className="grid max-w-none grid-cols-2 gap-x-5 gap-y-3 px-[34px] py-[18px] @min-[640px]/page:grid-cols-4"
    >
      {figures.map(({ value, label }, i) => (
        <p key={i} className="flex min-w-0 flex-col">
          <span className="text-section-title leading-6 text-primary tabular-nums">{value}</span>
          <span className="text-hint text-tertiary">{label}</span>
        </p>
      ))}
    </SettingsSheet>
  );
};
