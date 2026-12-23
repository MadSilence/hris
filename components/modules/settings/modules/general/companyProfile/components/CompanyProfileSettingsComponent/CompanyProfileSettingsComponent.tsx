"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Building03Icon, Calendar03Icon, Clock01Icon } from "@hugeicons/core-free-icons";
import type {
  CompanyGeneralDTO,
  UpdateCompanyGeneralRequest,
} from "@/api/modules/company/dto/CompanyDTO";
import { Input } from "@/components/desact/input";
import { CalendarField } from "@/components/modules/publicHolidays/CalendarField";
import { CalendarMark } from "@/components/modules/publicHolidays/CalendarMark";
import {
  SettingsField,
  SettingsPage,
  SettingsSaveRow,
  SettingsSection,
  SettingsSheet,
  SettingsValue,
} from "@/components/modules/settings/shared/SettingsSheet";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { LANGUAGE_NAMES, languagesOffered } from "@/i18n/locales";
import { companyHost, companyOrigin } from "@/lib/companyAddress";
import { timeZoneChoices } from "@/lib/timeZones";
import { cn } from "@/lib/cn";
import type { Company } from "@/models/company/Company";
import type { CompanySettings } from "@/models/company/CompanySettings";
import { sameChoice, tidyChoice } from "@/models/publicHolidays/calendarChoice";
import type { CalendarChoice, HolidayCalendar } from "@/models/publicHolidays/holidayCalendars";

type Props = {
  company: Company;
  settings: CompanySettings;
  /** Null for a reader who may not see calendars: the section is left out. */
  calendars: HolidayCalendar[] | null;
  canEdit: boolean;
  canEditCalendar: boolean;
  /** Rejects when refused; the refusal comes back as `error`. */
  onSave: (body: UpdateCompanyGeneralRequest) => Promise<Pick<CompanyGeneralDTO, "company" | "settings">>;
  saving: boolean;
  error: string | null;
};

const DAYS = [
  { value: "MONDAY", short: "days.monday.short", long: "days.monday.long" },
  { value: "TUESDAY", short: "days.tuesday.short", long: "days.tuesday.long" },
  { value: "WEDNESDAY", short: "days.wednesday.short", long: "days.wednesday.long" },
  { value: "THURSDAY", short: "days.thursday.short", long: "days.thursday.long" },
  { value: "FRIDAY", short: "days.friday.short", long: "days.friday.long" },
  { value: "SATURDAY", short: "days.saturday.short", long: "days.saturday.long" },
  { value: "SUNDAY", short: "days.sunday.short", long: "days.sunday.long" },
] as const;

const sameDays = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join();

const choiceOf = (calendar: HolidayCalendar | undefined): CalendarChoice | null =>
  calendar ? { kind: "CALENDAR", calendarId: calendar.id } : null;

/** Settings › Company: who the company is, how it keeps time and its default holidays, kept by one Save. */
export const CompanyProfileSettingsComponent: React.FC<Props> = ({
  company,
  settings,
  calendars,
  canEdit,
  canEditCalendar,
  onSave,
  saving,
  error,
}) => {
  const t = useTranslations("settings.company");
  const [name, setName] = React.useState(company.name);
  const [website, setWebsite] = React.useState(company.website ?? "");
  const [timezone, setTimezone] = React.useState(settings.timezone);
  const [language, setLanguage] = React.useState(settings.language);
  const [weekStartDay, setWeekStartDay] = React.useState(settings.weekStartDay);
  const [workingDays, setWorkingDays] = React.useState(settings.workingDays);
  const companyCalendar = calendars?.find((one) => one.companyDefault);
  const storedCalendarId = companyCalendar?.id;
  const [calendar, setCalendar] = React.useState(() => choiceOf(companyCalendar));
  // Held here as well: right after a save the read still answers with the old calendar.
  const [savedCalendar, setSavedCalendar] = React.useState(() => choiceOf(companyCalendar));
  const savedCalendarRef = React.useRef(savedCalendar);
  savedCalendarRef.current = savedCalendar;
  React.useEffect(() => {
    // A calendar the save has just added has its id only now; what the person is picking meanwhile stays.
    const stored: CalendarChoice | null = storedCalendarId ? { kind: "CALENDAR", calendarId: storedCalendarId } : null;
    setCalendar((now) => (sameChoice(now, savedCalendarRef.current) ? stored : now));
    setSavedCalendar(stored);
  }, [storedCalendarId]);
  const [tried, setTried] = React.useState(false);

  const profileDirty = name.trim() !== company.name || website.trim() !== (company.website ?? "");
  const settingsDirty =
    timezone !== settings.timezone ||
    weekStartDay !== settings.weekStartDay ||
    language !== settings.language ||
    !sameDays(workingDays, settings.workingDays);
  const calendarDirty = !sameChoice(calendar, savedCalendar);
  const dirty = profileDirty || settingsDirty || calendarDirty;

  /*
   * The versions the form was opened with, so a colleague's save in between is refused. Each half follows the latest
   * read only while it is unchanged; once somebody types, its version is held.
   */
  const [profileVersion, setProfileVersion] = React.useState(company.version);
  const [settingsVersion, setSettingsVersion] = React.useState(settings.version);
  React.useEffect(() => {
    if (!profileDirty) setProfileVersion(company.version);
  }, [profileDirty, company.version]);
  React.useEffect(() => {
    if (!settingsDirty) setSettingsVersion(settings.version);
  }, [settingsDirty, settings.version]);

  const nameMissing = name.trim() === "";
  const noWorkingDays = workingDays.length === 0;

  const save = async () => {
    setTried(true);
    if (nameMissing || noWorkingDays) return;
    if (!dirty) return;
    try {
      const saved = await onSave({
        ...(profileDirty && {
          company: { name: name.trim(), website: website.trim() || null, version: profileVersion },
        }),
        ...(settingsDirty && {
          settings: {
            timezone,
            workingDays: DAYS.map((day) => day.value).filter((day) => workingDays.includes(day)),
            weekStartDay,
            language,
            version: settingsVersion,
          },
        }),
        ...(calendarDirty && calendar && { holidayCalendar: calendar }),
      });
      setName(saved.company.name);
      setWebsite(saved.company.website ?? "");
      setProfileVersion(saved.company.version);
      setSettingsVersion(saved.settings.version);
      setSavedCalendar(calendar);
      setTried(false);
    } catch {
      // The refusal is `error`, in the save row.
    }
  };

  // A company already on a zone outside the list keeps it: narrowing the menu must not rewrite saved data.
  const zones = React.useMemo(
    () => timeZoneChoices(settings.timezone).map(({ zone, label, keywords }) => ({ value: zone, label, keywords })),
    [settings.timezone],
  );
  const languages = languagesOffered(language).map((code) => ({ value: code, label: LANGUAGE_NAMES[code] }));
  const weekDays = DAYS.map((day) => ({ value: day.value, label: t(day.long) }));
  const labelOf = (options: { value: string; label: string }[], value: string | null) =>
    options.find((option) => option.value === value)?.label;

  return (
    <SettingsPage title={t("title")}>
      <SettingsSheet>
        <SettingsSection icon={Building03Icon} title={t("identity.title")}>
          {canEdit ? (
            <>
              <SettingsField
                label={t("identity.name")}
                htmlFor="company-name"
                error={nameMissing && tried ? t("identity.nameRequired") : null}
              >
                <Input
                  id="company-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  aria-invalid={(nameMissing && tried) || undefined}
                  disabled={saving}
                />
              </SettingsField>
              <SettingsField label={t("identity.website")} htmlFor="company-website">
                <Input
                  id="company-website"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                  placeholder={t("identity.websiteExample")}
                  disabled={saving}
                />
              </SettingsField>
              <LoginAddress subdomain={company.subdomain} />
            </>
          ) : (
            <>
              <SettingsValue label={t("identity.name")} value={company.name} />
              <SettingsValue label={t("identity.website")} value={company.website} />
              <LoginAddress subdomain={company.subdomain} readOnly />
            </>
          )}
        </SettingsSection>

        <SettingsSection icon={Clock01Icon} title={t("time.title")}>
          {canEdit ? (
            <>
              <SettingsField label={t("language.label")} htmlFor="company-language" hint={t("language.hint")}>
                <SearchableSelect
                  id="company-language"
                  options={languages}
                  value={language}
                  onChange={(value) => value && setLanguage(value)}
                  findLabel={t("language.find")}
                  clearable={false}
                  disabled={saving}
                />
              </SettingsField>
              <SettingsField label={t("time.timezone")} htmlFor="company-timezone">
                <SearchableSelect
                  id="company-timezone"
                  options={zones}
                  value={timezone || null}
                  onChange={(value) => value && setTimezone(value)}
                  placeholder={t("time.timezonePlaceholder")}
                  findLabel={t("time.findTimezone")}
                  clearable={false}
                  disabled={saving}
                />
              </SettingsField>
              <SettingsField label={t("time.weekStart")} htmlFor="company-week-start">
                <SearchableSelect
                  id="company-week-start"
                  options={weekDays}
                  value={weekStartDay}
                  onChange={(value) => value && setWeekStartDay(value)}
                  findLabel={t("time.findDay")}
                  clearable={false}
                  disabled={saving}
                />
              </SettingsField>
              <WorkingDays
                value={workingDays}
                onChange={setWorkingDays}
                error={noWorkingDays && tried ? t("time.noWorkingDays") : null}
                disabled={saving}
              />
            </>
          ) : (
            <>
              <SettingsValue label={t("language.label")} value={labelOf(languages, settings.language)} />
              <SettingsValue label={t("time.timezone")} value={labelOf(zones, settings.timezone)} />
              <SettingsValue label={t("time.weekStart")} value={labelOf(weekDays, settings.weekStartDay)} />
              <SettingsValue
                label={t("time.workingDays")}
                value={DAYS.filter((day) => settings.workingDays.includes(day.value)).map((day) => t(day.short)).join(", ")}
              />
            </>
          )}
        </SettingsSection>

        {calendars && (
          <SettingsSection icon={Calendar03Icon} title={t("holidays.title")}>
            {canEdit && canEditCalendar ? (
              <SettingsField label={t("holidays.calendar")} htmlFor="company-calendar" hint={t("holidays.hint")}>
                <CalendarField
                  id="company-calendar"
                  value={calendar}
                  onChange={(choice) => setCalendar(tidyChoice(choice))}
                  fallbackLabel={companyCalendar?.name}
                  disabled={saving}
                />
              </SettingsField>
            ) : (
              <SettingsValue
                label={t("holidays.calendar")}
                value={
                  companyCalendar && (
                    <span className="flex items-center gap-2">
                      <CalendarMark calendar={companyCalendar} size={20} />
                      {companyCalendar.name}
                    </span>
                  )
                }
              />
            )}
          </SettingsSection>
        )}

        {canEdit && (
          <SettingsSaveRow
            dirty={dirty}
            saving={saving}
            error={error}
            onSave={() => void save()}
          />
        )}
      </SettingsSheet>
    </SettingsPage>
  );
};

const WorkingDays: React.FC<{
  value: string[];
  onChange: (days: string[]) => void;
  error: string | null;
  disabled: boolean;
}> = ({ value, onChange, error, disabled }) => {
  const t = useTranslations("settings.company");
  const labelId = React.useId();
  return (
    <SettingsField label={t("time.workingDays")} labelId={labelId} error={error}>
      <div role="group" aria-labelledby={labelId} className="flex flex-wrap gap-1.5">
        {DAYS.map((day) => {
          const on = value.includes(day.value);
          return (
            <button
              key={day.value}
              type="button"
              aria-pressed={on}
              disabled={disabled}
              onClick={() => onChange(on ? value.filter((one) => one !== day.value) : [...value, day.value])}
              className={cn(
                "h-9 cursor-pointer rounded-pill border px-3 text-label outline-none focus-visible:shadow-focus disabled:cursor-not-allowed",
                on ? "border-transparent bg-accent-muted text-accent-text" : "border-field text-secondary hover:bg-subtle",
                error && !on && "border-danger",
              )}
            >
              {t(day.short)}
            </button>
          );
        })}
      </div>
    </SettingsField>
  );
};

/** Where the company's people log in: text to copy, not a disabled input that looks editable. */
const LoginAddress: React.FC<{ subdomain: string; readOnly?: boolean }> = ({ subdomain, readOnly }) => {
  const t = useTranslations("settings.company");
  const tCommon = useTranslations("common");
  const web = useAppDataContext().envConfig?.web;
  const address = web ? companyHost(subdomain, web) : subdomain;
  const [copied, setCopied] = React.useState(false);
  if (readOnly) return <SettingsValue label={t("signInAddress")} value={address} />;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(web ? `${companyOrigin(subdomain, web)}/login` : address);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <SettingsField label={t("signInAddress")}>
      <div className="flex h-9 min-w-0 items-center justify-between gap-2 rounded-control border border-strong px-3">
        <span data-test="company-sign-in-address" className="truncate text-body text-primary">{address}</span>
        <button
          type="button"
          onClick={() => void copy()}
          className="shrink-0 cursor-pointer rounded-control text-label text-accent-text outline-none hover:underline focus-visible:shadow-focus"
        >
          {copied ? tCommon("states.copied") : tCommon("actions.copy")}
        </button>
      </div>
    </SettingsField>
  );
};
