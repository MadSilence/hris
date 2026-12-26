"use client";

import { useState, type FC, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Building06Icon, Calendar03Icon, LeftToRightListBulletIcon } from "@hugeicons/core-free-icons";
import { PublicHolidayDayPart } from "@/api/modules/publicHolidays/holidays/dto";
import { Button } from "@/components/desact/button";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { DayActions, HolidayList } from "@/components/modules/publicHolidays/CalendarPage/HolidayList";
import { useDaysOffWeek } from "@/components/modules/publicHolidays/CalendarPage/yearOfHolidays";
import { useCompanyDaysOff } from "@/components/modules/publicHolidays/data";
import { HolidayYear, YearStepper, type YearDay } from "@/components/modules/publicHolidays/HolidayYear";
import { SettingsLoadError, SettingsPage, SettingsSheet } from "@/components/modules/settings/shared/SettingsSheet";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useShortDates } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { CompanyDayOff, CompanyDaysOffYear } from "@/models/publicHolidays/holidayCalendars";
import { CompanyDayDialog } from "./CompanyDayDialog";
import { countDays } from "./countDays";
import { DeleteCompanyDayDialog } from "./DeleteCompanyDayDialog";

/** A day that repeats is one entry with a date in every year. */
const keyOf = (day: Pick<CompanyDayOff, "id" | "from">) => `${day.id}:${day.from}`;

/** The years the server keeps holidays for. */
const FIRST_YEAR = 1900;
const LAST_YEAR = 2100;

type Open = { kind: "add"; date?: string } | { kind: "edit" | "delete"; day: CompanyDayOff };

/** Settings › Public holidays › Company days off. */
export const CompanyDaysOffPage: FC = () => {
  const t = useTranslations("holidays.companyDays");
  const tPage = useTranslations("holidays.page");
  const [asked, setAsked] = useState<number>();
  const [open, setOpen] = useState<Open | null>(null);
  const current = useCompanyDaysOff();
  const shown = useCompanyDaysOff(asked);

  const failed = current.isError ? current : shown.isError ? shown : null;
  if (failed) return <SettingsLoadError error={failed.error} onRetry={() => void failed.refetch()} />;

  const currentYear = current.data?.currentYear;
  const year = asked ?? currentYear;
  const data = shown.data;
  const ended = year !== undefined && currentYear !== undefined && year < currentYear;
  const editable = data !== undefined && !ended;

  return (
    <SettingsPage
      title={t("title")}
      steps={[{ label: tPage("title"), href: "/settings/time/public-holidays" }]}
      mark={
        <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-accent-subtle">
          <Icon icon={Building06Icon} className="size-[18px]" />
        </span>
      }
      action={editable && <Button type="button" glyph="add" onClick={() => setOpen({ kind: "add" })}>{t("add")}</Button>}
      tabs={<p className="text-body text-secondary">{t("about")}</p>}
    >
      <div className="flex flex-col gap-3">
        <Totals data={data} />
        <Year
          year={year}
          data={data}
          ended={ended}
          onYear={setAsked}
          onOpen={editable ? setOpen : undefined}
        />
      </div>
      {open && data && (open.kind === "delete" ? (
        <DeleteCompanyDayDialog day={open.day} year={data.year} onClose={() => setOpen(null)} />
      ) : (
        <CompanyDayDialog
          day={open.kind === "edit" ? open.day : undefined}
          date={open.kind === "add" ? open.date : undefined}
          year={data.year}
          people={data.people}
          onClose={() => setOpen(null)}
          onSaved={(from) => setAsked(Number(from.slice(0, 4)))}
          onDelete={open.kind === "edit" ? () => setOpen({ kind: "delete", day: open.day }) : undefined}
        />
      ))}
    </SettingsPage>
  );
};

const Totals: FC<{ data?: CompanyDaysOffYear }> = ({ data }) => {
  const t = useTranslations("holidays.companyDays");
  const dates = useShortDates();
  const daysOffWeek = useDaysOffWeek();
  const figures: { id: string; value: ReactNode; label: string }[] = [];
  if (data) {
    const { total, working, weekends } = countDays(data.days, data.year, daysOffWeek);
    figures.push(
      { id: "total", value: total, label: t("daysOffIn", { count: total, year: String(data.year) }) },
      { id: "working", value: working, label: t("onWorkingDays") },
      { id: "weekends", value: weekends, label: t("onWeekends") },
      data.next
        ? { id: "next", value: dates.date(data.next.from, { weekday: true, hideYear: true }), label: t("nextNamed", { name: data.next.name }) }
        : { id: "next", value: "–", label: t("next") },
    );
  }
  return (
    <SettingsSheet className="grid max-w-[1000px] grid-cols-2 gap-x-5 gap-y-4 px-[34px] py-[18px] @min-[720px]/page:grid-cols-4">
      {data
        ? figures.map(({ id, value, label }) => (
            <div key={id} className="flex min-w-0 flex-col">
              <span className="text-section-title text-primary tabular-nums">{value}</span>
              <span className="text-hint break-words text-tertiary">{label}</span>
            </div>
          ))
        : [0, 1, 2, 3].map((figure) => <span key={figure} className="shimmer block h-10 w-3/5 rounded-control bg-mist" />)}
    </SettingsSheet>
  );
};

const Year: FC<{
  year?: number;
  data?: CompanyDaysOffYear;
  ended: boolean;
  onYear: (year: number) => void;
  /** Absent, the year is only read. */
  onOpen?: (open: Open) => void;
}> = ({ year, data, ended, onYear, onOpen }) => {
  const t = useTranslations("holidays.companyDays");
  const [view, setView] = useState<"calendar" | "list">("calendar");
  const daysOffWeek = useDaysOffWeek();

  const days: YearDay[] = (data?.days ?? []).map(({ id, name, from, to, dayPart }) => ({
    id: keyOf({ id, from }),
    name,
    from,
    to,
    half: dayPart === PublicHolidayDayPart.HalfDay,
    // Here the days off are what the year is about, so they take the filled look holidays have elsewhere.
    companyDay: false,
  }));
  const act = (kind: "edit" | "delete") => (key: string) => {
    const day = data?.days.find((one) => keyOf(one) === key);
    if (day) onOpen?.({ kind, day });
  };
  const edit = onOpen && act("edit");
  const remove = onOpen && act("delete");
  const pressDay = (date: string) => {
    const day = data?.days.find((one) => one.from <= date && date <= one.to);
    onOpen?.(day ? { kind: "edit", day } : { kind: "add", date });
  };

  return (
    <SettingsSheet className="max-w-[1000px] overflow-hidden">
      <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-[34px] py-3.5">
        {year === undefined
          ? <span className="shimmer block h-7 w-28 rounded-control bg-mist" />
          : <YearStepper year={year} onChange={onYear} min={FIRST_YEAR} max={LAST_YEAR} />}
        <SegmentedControl<"calendar" | "list">
          size="pill"
          accent
          fill={false}
          aria-label={t("view")}
          value={view}
          onChange={setView}
          options={[
            { value: "calendar", label: <View icon={Calendar03Icon}>{t("calendar")}</View> },
            { value: "list", label: <View icon={LeftToRightListBulletIcon}>{t("list")}</View> },
          ]}
        />
      </div>
      {ended && (
        <p className="flex items-center gap-3 border-t border-divider bg-accent-subtle px-[34px] py-[18px] text-body text-primary">
          <Icon icon={Calendar03Icon} className="size-[18px] shrink-0 text-accent-text" />
          {t("yearEnded", { year: String(year) })}
        </p>
      )}
      <div className={cn(view === "calendar" && "border-t border-divider")}>
        {!data ? (
          <div aria-busy className="grid grid-cols-2 gap-x-10 gap-y-6 px-[34px] py-6 @min-[960px]/page:grid-cols-4">
            {Array.from({ length: 8 }, (_, month) => <span key={month} className="shimmer block h-40 rounded-control bg-mist" />)}
          </div>
        ) : view === "calendar" ? (
          <HolidayYear
            year={data.year}
            days={days}
            daysOffWeek={daysOffWeek}
            onDayClick={onOpen && pressDay}
            cardActions={edit && remove && ((day) => <DayActions day={day} onEdit={edit} onDelete={remove} />)}
          />
        ) : data.days.length === 0 ? (
          <p className="border-t border-divider px-[34px] py-6 text-body text-secondary">{t("noneInYear", { year: String(data.year) })}</p>
        ) : (
          <HolidayList days={days} daysOffWeek={daysOffWeek} onEdit={edit} onDelete={remove} />
        )}
      </div>
    </SettingsSheet>
  );
};

const View: FC<{ icon: IconSvgElement; children: ReactNode }> = ({ icon, children }) => (
  <span className="flex items-center gap-1.5">
    <Icon icon={icon} size="sm" />
    {children}
  </span>
);
