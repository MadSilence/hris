"use client";

import { useState, type FC, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { CalendarField, useCalendarReader } from "@/components/modules/publicHolidays/CalendarField";
import { useCalendarChoices, useHolidayMutation, useHolidayWay } from "@/components/modules/publicHolidays/data";
import { WayCards } from "@/components/modules/publicHolidays/WhoGetsWhat";
import { SettingsLoadError, SettingsSheet } from "@/components/modules/settings/shared/SettingsSheet";
import { formatShortDate, useDisplayLanguage } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import type { CalendarChoice, HolidayWay, HolidayWayRow, HolidayWaySettings } from "@/models/publicHolidays/holidayCalendars";

/** The question asked once: how the company's people get their holidays. */
export const FirstOpening: FC = () => {
  const way = useHolidayWay();
  const tCommon = useTranslations("common");
  if (way.isError && !way.data) return <SettingsLoadError error={way.error} onRetry={() => void way.refetch()} />;
  if (!way.data) {
    return (
      <SettingsSheet role="status" aria-label={tCommon("states.loadingShort")} className="max-w-[1000px]">
        <div className="flex flex-col items-center gap-2 px-[34px] pt-11 pb-9">
          <span className="shimmer h-9 w-2/5 rounded-control bg-mist" />
          <span className="shimmer h-[22px] w-1/3 rounded-control bg-mist" />
          <div className="mt-6 grid w-full grid-cols-1 gap-3.5 @min-[480px]/page:grid-cols-2 @min-[860px]/page:grid-cols-4">
            {[0, 1, 2, 3].map((card) => (
              <span key={card} className="shimmer h-44 rounded-panel bg-mist" />
            ))}
          </div>
        </div>
        <div className="h-20 border-t border-divider" />
      </SettingsSheet>
    );
  }
  return <Question settings={way.data} />;
};

const Question: FC<{ settings: HolidayWaySettings }> = ({ settings }) => {
  const t = useTranslations("holidays.firstOpening");
  const tWay = useTranslations("holidays.way");
  const language = useDisplayLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const read = useCalendarReader();
  const year = useCalendarChoices().data?.year;
  const save = useHolidayMutation("saveHolidayWayAction");
  const [way, setWay] = useState<HolidayWay>("BY_COUNTRY");
  const [picked, setPicked] = useState<CalendarChoice | null>(null);

  const companys: CalendarChoice | null = settings.companyCalendarId
    ? { kind: "CALENDAR", calendarId: settings.companyCalendarId }
    : settings.companyCountry ? { kind: "COUNTRY", countryCode: settings.companyCountry } : null;
  const companysName = companys && read(companys).label;
  const everyone = picked ?? companys;
  const given = everyone ? read(everyone) : null;

  const send = async (rows: HolidayWayRow[], companyCalendar?: CalendarChoice): Promise<boolean> => {
    try {
      await save.mutateAsync([{
        way,
        ...(companyCalendar && { companyCalendar }),
        lines: rows.map(({ kind, ref, choice }) => ({ kind, ref, choice })),
        picked: [],
        version: settings.version,
      }]);
      return true;
    } catch {
      return false;
    }
  };
  // The page stops asking as soon as the way is saved, so this runs after the question is gone.
  const setUpMix = async () => {
    if (await send(settings.mix)) router.replace(`${pathname}?tab=who`, { scroll: false });
  };

  const strip = (rows: HolidayWayRow[], from: string, sent: HolidayWayRow[], none?: { title: string; text: string }) => {
    const marks = new Map<string, ReactNode>();
    for (const row of rows) {
      const calendar = read(row.choice);
      if (row.choice.kind === "CALENDAR" || row.choice.kind === "COUNTRY") marks.set(calendar.key, calendar.mark);
    }
    return (
      <>
        {marks.size > 0 && (
          <span className="flex max-w-[50%] flex-wrap gap-1.5 [&_img]:size-6 [&_svg]:size-6">
            {[...marks].map(([key, mark]) => <span key={key} className="flex">{mark}</span>)}
          </span>
        )}
        <Lines {...(marks.size === 0 && none ? none : { title: t("calendars", { n: marks.size }), text: from })} />
        <Button type="button" loading={save.isPending} onClick={() => void send(sent)}>{t("add", { n: marks.size })}</Button>
      </>
    );
  };

  return (
    <SettingsSheet className="max-w-[1000px]">
      <div className="px-[34px] pt-11 pb-9">
        <h2 className="text-center font-heading text-form-title text-primary">{t("title")}</h2>
        <p className="mt-2 mb-8 text-center text-record text-secondary">{t("text")}</p>
        <WayCards
          size="lg"
          value={way}
          hasOffices={settings.offices.length > 0}
          disabled={save.isPending}
          onPick={(next) => {
            save.reset();
            setWay(next);
          }}
        />
      </div>
      <div className="flex min-h-20 flex-wrap items-center gap-3.5 border-t border-divider px-[34px] py-5">
        {/* A country's rows are not sent: each follows the country's own calendar until somebody picks another. */}
        {way === "BY_COUNTRY" && strip(settings.countries, t("fromAddresses"), [], companysName
          ? { title: t("noAddresses"), text: t("noAddressesText", { calendar: companysName }) }
          : undefined)}
        {way === "BY_OFFICE" && strip(settings.offices, t("fromOffices"), settings.offices)}
        {way === "EVERYONE" && (
          <>
            <span id="first-everyone-gets" className="text-body font-medium text-primary">{t("everyoneGets")}</span>
            <div className="w-full max-w-80">
              <CalendarField
                aria-labelledby="first-everyone-gets"
                value={everyone}
                onChange={setPicked}
                placeholder={tWay("pickCalendar")}
                disabled={save.isPending}
              />
            </div>
            {given?.holidays !== undefined && year !== undefined ? (
              <Lines
                title={t("holidays", { n: given.holidays, year: String(year) })}
                text={given.next ? t("next", { date: formatShortDate(given.next, { weekday: true, language }) }) : null}
              />
            ) : (
              <span className="flex-1" />
            )}
            <Button
              type="button"
              loading={save.isPending}
              disabled={!everyone}
              onClick={() => everyone && void send([], everyone)}
            >
              {t("give")}
            </Button>
          </>
        )}
        {way === "MIX" && (
          <>
            <Lines title={t("mixTitle")} text={t("mixText", { n: settings.offices.length })} />
            <Button type="button" loading={save.isPending} onClick={() => void setUpMix()}>{t("setUp")}</Button>
          </>
        )}
        {save.error && <FieldError className="mt-0 w-full">{messageForError(save.error)}</FieldError>}
      </div>
    </SettingsSheet>
  );
};

const Lines: FC<{ title: string; text: string | null }> = ({ title, text }) => (
  <span className="flex min-w-0 flex-1 flex-col text-body text-secondary">
    <span className="font-medium text-primary">{title}</span>
    {text && <span>{text}</span>}
  </span>
);
