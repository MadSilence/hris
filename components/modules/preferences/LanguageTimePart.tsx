"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { IconSvgElement } from "@hugeicons/react";
import { Calendar03Icon, Clock01Icon, GlobeIcon, RepeatIcon, TranslateIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/desact/icon";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { FOLLOW_COMPANY, TimeZoneSelect } from "@/components/modules/firstRun/components/PersonalPreferencesForm";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import type { PersonalDateFormat, PersonalTimeFormat, PersonalWeekStart, UserSettingsDTO } from "@/api/modules/userSettings/dto";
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
  const companyLanguageName = companyLanguage ? LANGUAGE_NAMES[companyLanguage] : "";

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
          <SearchableSelect
            id="pref-language"
            options={[
              ...LANGUAGES_BY_NAME.map((code) => ({ value: code, label: LANGUAGE_NAMES[code] })),
              { value: FOLLOW_COMPANY, label: t("sameAsCompany"), hint: `(${companyLanguageName})`, keywords: companyLanguageName, special: true },
            ]}
            value={toLanguage(settings.language) ?? FOLLOW_COMPANY}
            onChange={(v) => v && v !== (toLanguage(settings.language) ?? FOLLOW_COMPANY) && void pickLanguage(v)}
            displayLabel={LANGUAGE_NAMES[toLanguage(settings.language) ?? companyLanguage ?? "en"]}
            findLabel={t("languageTime.findLanguage")}
            clearable={false}
          />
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
          <SearchableSelect
            id="pref-date-format"
            options={[
              ...DATE_FORMATS.map((format) => ({ value: format, label: sampleIn(format) })),
              { value: FOLLOW_COMPANY, label: t("sameAsCompany"), hint: `(${sampleIn(null)})`, keywords: sampleIn(null), special: true },
            ]}
            value={settings.dateFormat ?? FOLLOW_COMPANY}
            onChange={(v) => {
              if (!v || v === (settings.dateFormat ?? FOLLOW_COMPANY)) return;
              const next = v === FOLLOW_COMPANY ? null : (v as PersonalDateFormat);
              void save({ dateFormat: next ?? "" }, { dateFormat: next }, "dateFormat");
            }}
            displayLabel={sampleIn(settings.dateFormat ?? null)}
            findLabel={t("languageTime.findFormat")}
            clearable={false}
          />
        </Field>

        <Field id="pref-time-format" icon={Clock01Icon} label={t("languageTime.timeFormat")}>
          <SearchableSelect
            id="pref-time-format"
            options={[
              ...TIME_FORMATS.map((format) => ({ value: format, label: t(format === "H12" ? "languageTime.h12" : "languageTime.h24") })),
              { value: FOLLOW_COMPANY, label: t("sameAsCompany"), hint: `(${companyClock})`, keywords: companyClock, special: true },
            ]}
            value={settings.timeFormat ?? FOLLOW_COMPANY}
            onChange={(v) => {
              if (!v || v === (settings.timeFormat ?? FOLLOW_COMPANY)) return;
              const next = v === FOLLOW_COMPANY ? null : (v as PersonalTimeFormat);
              void save({ timeFormat: next ?? "" }, { timeFormat: next }, "timeFormat");
            }}
            displayLabel={settings.timeFormat ? t(settings.timeFormat === "H12" ? "languageTime.h12" : "languageTime.h24") : companyClock}
            findLabel={t("languageTime.findFormat")}
            clearable={false}
          />
        </Field>

        <Field id="pref-week-start" icon={RepeatIcon} label={t("languageTime.weekStart")}>
          <SearchableSelect
            id="pref-week-start"
            options={[
              ...WEEK_STARTS.map((day) => ({ value: day, label: t(`languageTime.days.${day}`) })),
              { value: FOLLOW_COMPANY, label: t("sameAsCompany"), hint: `(${t(`languageTime.days.${companyWeekStart}`)})`, keywords: t(`languageTime.days.${companyWeekStart}`), special: true },
            ]}
            value={settings.weekStart ?? FOLLOW_COMPANY}
            onChange={(v) => {
              if (!v || v === (settings.weekStart ?? FOLLOW_COMPANY)) return;
              const next = v === FOLLOW_COMPANY ? null : (v as PersonalWeekStart);
              void save({ weekStart: next ?? "" }, { weekStart: next }, "weekStart");
            }}
            displayLabel={t(`languageTime.days.${settings.weekStart ?? companyWeekStart}`)}
            findLabel={t("languageTime.findDay")}
            clearable={false}
          />
        </Field>
      </div>
    </PreferencesPart>
  );
};
