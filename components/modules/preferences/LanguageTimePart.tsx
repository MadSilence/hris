"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { IconSvgElement } from "@hugeicons/react";
import { Calendar03Icon, Clock01Icon, GlobeIcon, RepeatIcon, TranslateIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/desact/icon";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/desact/select";
import { FOLLOW_COMPANY, TimeZoneSelect } from "@/components/modules/firstRun/components/PersonalPreferencesForm";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import type { PersonalDateFormat, PersonalTimeFormat, PersonalWeekStart, UserSettingsDTO } from "@/api/modules/firstRun/dto";
import type { Messages } from "@/i18n/messages";
import { LANGUAGE_NAMES, LANGUAGES_BY_NAME, toLanguage, type Language } from "@/i18n/locales";
import { dateStyleOf, formatDisplayDate, readerDateStyle, setDisplayPreferences, twelveHourClock, useDisplayLanguage } from "@/lib/date";
import { PreferencesPart, useSaveSetting } from "./sheet";

const DATE_FORMATS: PersonalDateFormat[] = ["WORDS", "DMY", "MDY", "ISO"];
const TIME_FORMATS: PersonalTimeFormat[] = ["H24", "H12"];
const WEEK_STARTS: PersonalWeekStart[] = ["MONDAY", "SUNDAY", "SATURDAY"];

const Field: React.FC<{ id: string; icon: IconSvgElement; label: string; children: React.ReactNode }> = ({ id, icon, label, children }) => (
  <div className="flex min-w-0 flex-col gap-2">
    <label htmlFor={id} className="flex items-center gap-1.5 text-label text-primary">
      <Icon icon={icon} size="sm" className="text-tertiary" />
      {label}
    </label>
    {children}
  </div>
);

/** "Same as the company" with the company's own value beside it in grey. */
const SameAsCompany: React.FC<{ value: string }> = ({ value }) => {
  const t = useTranslations("preferences");
  return (
    <span className="min-w-0 truncate">
      {t("sameAsCompany")} <span className="text-tertiary">({value})</span>
    </span>
  );
};

/**
 * How the product reads to this person: language, time zone, date format, clock and the first day of the week.
 * Each is the company's until the person picks their own. A closed field reads the value in effect; whose it is, the
 * open list says — "Same as the company (…)" does not fit the field and its value would be what is cut off.
 */
export const LanguageTimePart: React.FC<{ settings: UserSettingsDTO }> = ({ settings }) => {
  const t = useTranslations("preferences");
  const { company } = useCompanyData();
  const language = useDisplayLanguage();
  const save = useSaveSetting();

  const companyStyle = dateStyleOf(company?.dateStyle);
  const sample = React.useMemo(() => new Date(new Date().getFullYear(), 11, 16), []);
  const sampleIn = (format: PersonalDateFormat | null) =>
    formatDisplayDate(sample, { language, dateStyle: readerDateStyle(companyStyle, { dateFormat: format }) });
  const companyClock = twelveHourClock({ language, dateStyle: companyStyle }) ? t("languageTime.h12") : t("languageTime.h24");
  const companyWeekStart = (company?.weekStartDay ?? "MONDAY").toUpperCase() as keyof Messages["preferences"]["languageTime"]["days"];
  const companyLanguage = toLanguage(settings.companyLanguage);

  const pickLanguage = async (value: string) => {
    const next = value === FOLLOW_COMPANY ? null : (value as Language);
    const saved = await save({ language: next ?? "" }, { language: next }, "language");
    // A language is a catalogue read on the server: the page is loaded again in it.
    if (saved) window.location.reload();
  };

  const pickZone = async (zone: string | null) => {
    const saved = await save({ timeZone: zone ?? undefined, clearTimeZone: zone === null }, { timeZone: zone }, "timeZone");
    if (saved) setDisplayPreferences({ timeZone: zone });
  };

  return (
    <PreferencesPart icon={GlobeIcon} title={t("parts.languageTime")}>
      <div className="grid grid-cols-2 gap-x-8 gap-y-6 @max-[560px]/sheet:grid-cols-1">
        <Field id="pref-language" icon={TranslateIcon} label={t("languageTime.language")}>
          <Select value={toLanguage(settings.language) ?? FOLLOW_COMPANY} onValueChange={(v) => void pickLanguage(v)}>
            <SelectTrigger id="pref-language" className="w-full">
              <SelectValue>{LANGUAGE_NAMES[toLanguage(settings.language) ?? companyLanguage ?? "en"]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={FOLLOW_COMPANY}>
                <SameAsCompany value={companyLanguage ? LANGUAGE_NAMES[companyLanguage] : ""} />
              </SelectItem>
              {LANGUAGES_BY_NAME.map((code) => (
                <SelectItem key={code} value={code}>{LANGUAGE_NAMES[code]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field id="pref-zone" icon={GlobeIcon} label={t("languageTime.timeZone")}>
          <TimeZoneSelect
            id="pref-zone"
            value={settings.timeZone}
            onChange={(zone) => void pickZone(zone)}
            companyTimeZone={settings.companyTimeZone}
            valueAlone
          />
        </Field>

        <Field id="pref-date-format" icon={Calendar03Icon} label={t("languageTime.dateFormat")}>
          <Select
            value={settings.dateFormat ?? FOLLOW_COMPANY}
            onValueChange={(v) => {
              const next = v === FOLLOW_COMPANY ? null : (v as PersonalDateFormat);
              void save({ dateFormat: next ?? "" }, { dateFormat: next }, "dateFormat");
            }}
          >
            <SelectTrigger id="pref-date-format" className="w-full">
              <SelectValue>{sampleIn(settings.dateFormat ?? null)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={FOLLOW_COMPANY}><SameAsCompany value={sampleIn(null)} /></SelectItem>
              {DATE_FORMATS.map((format) => (
                <SelectItem key={format} value={format}>{sampleIn(format)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field id="pref-time-format" icon={Clock01Icon} label={t("languageTime.timeFormat")}>
          <Select
            value={settings.timeFormat ?? FOLLOW_COMPANY}
            onValueChange={(v) => {
              const next = v === FOLLOW_COMPANY ? null : (v as PersonalTimeFormat);
              void save({ timeFormat: next ?? "" }, { timeFormat: next }, "timeFormat");
            }}
          >
            <SelectTrigger id="pref-time-format" className="w-full">
              <SelectValue>
                {settings.timeFormat ? t(settings.timeFormat === "H12" ? "languageTime.h12" : "languageTime.h24") : companyClock}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={FOLLOW_COMPANY}><SameAsCompany value={companyClock} /></SelectItem>
              {TIME_FORMATS.map((format) => (
                <SelectItem key={format} value={format}>{format === "H12" ? t("languageTime.h12") : t("languageTime.h24")}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field id="pref-week-start" icon={RepeatIcon} label={t("languageTime.weekStart")}>
          <Select
            value={settings.weekStart ?? FOLLOW_COMPANY}
            onValueChange={(v) => {
              const next = v === FOLLOW_COMPANY ? null : (v as PersonalWeekStart);
              void save({ weekStart: next ?? "" }, { weekStart: next }, "weekStart");
            }}
          >
            <SelectTrigger id="pref-week-start" className="w-full">
              <SelectValue>{t(`languageTime.days.${settings.weekStart ?? companyWeekStart}`)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={FOLLOW_COMPANY}>
                <SameAsCompany value={t(`languageTime.days.${companyWeekStart}`)} />
              </SelectItem>
              {WEEK_STARTS.map((day) => (
                <SelectItem key={day} value={day}>{t(`languageTime.days.${day}`)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
    </PreferencesPart>
  );
};
