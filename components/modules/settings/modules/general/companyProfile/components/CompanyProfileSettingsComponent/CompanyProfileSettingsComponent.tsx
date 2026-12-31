"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { copyText } from "@/lib/clipboard";
import { Building03Icon, Calendar03Icon, Clock01Icon } from "@hugeicons/core-free-icons";
import type { UpdateCompanyGeneralRequest } from "@/api/modules/company/dto/CompanyDTO";
import { Input } from "@/components/desact/input";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { CalendarField } from "@/components/modules/publicHolidays/CalendarField";
import { CalendarMark } from "@/components/modules/publicHolidays/CalendarMark";
import { usePlaceDraft } from "@/components/modules/settings/modules/places";
import {
  SavedElsewhere,
  SettingsField,
  SettingsPage,
  SettingsSaveRow,
  SettingsSection,
  SettingsSheet,
  SettingsValue,
} from "@/components/ui/SettingsSheet";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { LANGUAGE_NAMES, languagesOffered } from "@/i18n/locales";
import { COMPANY_NAME_MAX_LENGTH, companyHost, companyOrigin } from "@/lib/companyAddress";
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
  onSave: (body: UpdateCompanyGeneralRequest) => Promise<unknown>;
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

/** In the week's order, so a day taken off and put back is no change. */
const inOrder = (days: string[]) => DAYS.map((day) => day.value as string).filter((day) => days.includes(day));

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
  // The versions the form was opened with, one for each half: a colleague's save in between is refused, and Save again
  // keeps what was typed here over theirs.
  const profile = usePlaceDraft({ name: company.name, website: company.website ?? "" }, company.version);
  const time = usePlaceDraft(
    {
      timezone: settings.timezone,
      language: settings.language,
      weekStartDay: settings.weekStartDay,
      workingDays: inOrder(settings.workingDays),
    },
    settings.version,
  );
  const { name, website } = profile.values;
  const { timezone, language, weekStartDay, workingDays } = time.values;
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

  const calendarDirty = !sameChoice(calendar, savedCalendar);
  const dirty = profile.dirty || time.dirty || calendarDirty;
  const changes = profile.changes + time.changes + Number(calendarDirty);
  const savedElsewhere = profile.savedElsewhere || time.savedElsewhere;
  const guard = useUnsavedChangesGuard(dirty);

  const nameMissing = name.trim() === "";
  const noWorkingDays = workingDays.length === 0;

  const save = async (): Promise<boolean> => {
    setTried(true);
    if (nameMissing || noWorkingDays) return false;
    if (!dirty) return true;
    try {
      await onSave({
        ...(profile.dirty && {
          company: { name: name.trim(), website: website.trim() || null, version: profile.version },
        }),
        ...(time.dirty && {
          settings: {
            timezone,
            workingDays,
            weekStartDay,
            language,
            version: time.version,
          },
        }),
        ...(calendarDirty && calendar && { holidayCalendar: calendar }),
      });
      profile.clear();
      time.clear();
      setSavedCalendar(calendar);
      setTried(false);
      return true;
    } catch (refusal) {
      profile.refused(refusal);
      time.refused(refusal);
      return false;
    }
  };

  const zones = React.useMemo(
    () => timeZoneChoices(settings.timezone).map(({ zone, label, keywords, searchOnly }) => ({ value: zone, label, keywords, searchOnly })),
    [settings.timezone],
  );
  const languages = languagesOffered(language).map((code) => ({ value: code, label: LANGUAGE_NAMES[code] }));
  const weekDays = DAYS.map((day) => ({ value: day.value, label: t(day.long) }));
  const labelOf = (options: { value: string; label: string }[], value: string | null) =>
    options.find((option) => option.value === value)?.label;

  return (
    <SettingsPage title={t("title")}>
      {savedElsewhere && <SavedElsewhere />}
      <SettingsSheet>
        <SettingsSection icon={Building03Icon} title={t("identity.title")}>
          {canEdit ? (
            <>
              <SettingsField
                label={t("identity.name")}
                htmlFor="company-name"
                required
                error={nameMissing && tried ? t("identity.nameRequired") : null}
              >
                <Input
                  id="company-name"
                  maxLength={COMPANY_NAME_MAX_LENGTH}
                  value={name}
                  onChange={(event) => profile.change({ name: event.target.value })}
                  aria-invalid={(nameMissing && tried) || undefined}
                  disabled={saving}
                />
              </SettingsField>
              <SettingsField label={t("identity.website")} required={false} htmlFor="company-website">
                <Input
                  id="company-website"
                  value={website}
                  onChange={(event) => profile.change({ website: event.target.value })}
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
                  onChange={(value) => value && time.change({ language: value })}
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
                  onChange={(value) => value && time.change({ timezone: value })}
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
                  onChange={(value) => value && time.change({ weekStartDay: value })}
                  findLabel={t("time.findDay")}
                  clearable={false}
                  disabled={saving}
                />
              </SettingsField>
              <WorkingDays
                value={workingDays}
                onChange={(days) => time.change({ workingDays: inOrder(days) })}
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
      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        onCancelAction={guard.stay}
        onConfirmAction={guard.leave}
        onSaveAction={save}
        changes={changes}
      />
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
  const [copied, setCopied] = React.useState<boolean | null>(null);
  if (readOnly) return <SettingsValue label={t("signInAddress")} value={address} />;

  const copy = async () => setCopied(await copyText(web ? `${companyOrigin(subdomain, web)}/login` : address));
  return (
    <SettingsField label={t("signInAddress")} error={copied === false ? tCommon("states.copyFailed") : null}>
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
