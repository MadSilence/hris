"use client";

import { useId, useState, type FC, type KeyboardEvent, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Briefcase01Icon, Calendar03Icon, Cancel01Icon, Delete02Icon, Download01Icon, Link02Icon } from "@hugeicons/core-free-icons";
import { useCanAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/desact/select";
import { CALENDAR_ICONS } from "@/components/modules/publicHolidays/CalendarMark";
import { ExportDataModal, triggerExportDownload } from "@/components/modules/settings/shared/ExportDataModal";
import { SettingsSaveRow, SettingsSection, SettingsSheet } from "@/components/modules/settings/shared/SettingsSheet";
import { cn } from "@/lib/cn";
import { useDisplayLanguage, useDisplayLocale } from "@/lib/date";
import { countryName } from "@/models/attribute/managedCatalogs";
import {
  HOLIDAY_CALENDAR_ICONS,
  type HolidayCalendar,
  type HolidayCalendarIcon,
  type WeekendRule,
} from "@/models/publicHolidays/holidayCalendars";
import { DetailRow } from "./DetailRow";
import { FeedLinkRow } from "./FeedLinkRow";
import type { DetailsDraft } from "./useDetailsDraft";
import { WEEKDAYS } from "./yearOfHolidays";

const RULES: WeekendRule[] = ["NONE", "NEXT_WORKING_DAY", "PREVIOUS_WORKING_DAY", "NEAREST_WORKING_DAY", "MANUAL_COMPENSATION"];
const MAX_NAME = 120;

/** The calendar's own settings. A country's calendar follows its law, so only its link and its removal are for anyone here. */
export const DetailsTab: FC<{ calendar: HolidayCalendar; draft: DetailsDraft; onRemove: () => void }> = ({ calendar, draft, onRemove }) => {
  const t = useTranslations("holidays.details");
  const tCommon = useTranslations("common");
  const canRemove = useCanAccess("ORG.PUBLIC_HOLIDAY_CALENDAR", "MANAGE");
  const [exporting, setExporting] = useState(false);
  const [downloading, setDownloading] = useState(false);

  return (
    <>
      <SettingsSheet>
        {calendar.official ? <CountryDetails calendar={calendar} /> : <OwnDetails draft={draft} />}
        <SettingsSection wide icon={Link02Icon} title={t("app")}>
          <FeedLinkRow calendarId={calendar.id} />
        </SettingsSection>
        <SettingsSection wide icon={Download01Icon} title={t("file")}>
          <Line text={t("fileText")}>
            <Button type="button" variant="secondary" onClick={() => setExporting(true)}>{tCommon("actions.export")}</Button>
          </Line>
        </SettingsSection>
        {canRemove && (
          <SettingsSection wide icon={calendar.official ? Cancel01Icon : Delete02Icon} title={calendar.official ? t("remove") : t("delete")}>
            <Line text={calendar.official ? t("removeText", { country: calendar.name }) : t("deleteText", { count: calendar.peopleCount ?? 0 })}>
              {calendar.official ? (
                <Button type="button" variant="secondary" onClick={onRemove}>{tCommon("actions.remove")}</Button>
              ) : (
                <Button type="button" variant="destructive" onClick={onRemove}>{tCommon("actions.delete")}</Button>
              )}
            </Line>
          </SettingsSection>
        )}
        {!calendar.official && (
          <SettingsSaveRow dirty={draft.dirty} saving={draft.saving} error={draft.error} onSave={() => void draft.save()} />
        )}
      </SettingsSheet>
      <ExportDataModal
        isOpen={exporting}
        isLoading={downloading}
        title={t("exportTitle", { name: calendar.name })}
        description={t("exportText")}
        includedText={t("exportIncluded")}
        onCancelAction={() => setExporting(false)}
        onConfirmAction={({ format }) => {
          setDownloading(true);
          triggerExportDownload(`/api/public-holiday/calendars/${calendar.id}/export`, format)
            // The download shows its own refusal; the window stays for another try.
            .then(() => setExporting(false), () => undefined)
            .finally(() => setDownloading(false));
        }}
      />
    </>
  );
};

const Line: FC<{ text: string; children: ReactNode }> = ({ text, children }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
    <p className="min-w-0 flex-1 basis-60 py-2 text-body text-secondary">{text}</p>
    {children}
  </div>
);

const OwnDetails: FC<{ draft: DetailsDraft }> = ({ draft }) => {
  const t = useTranslations("holidays.details");
  const id = useId();
  const { values, change, saving, nameError } = draft;
  return (
    <>
      <SettingsSection wide icon={Calendar03Icon} title={t("calendar")}>
        <DetailRow label={t("name")} htmlFor={`${id}-name`} error={nameError}>
          <Input
            id={`${id}-name`}
            value={values.name}
            maxLength={MAX_NAME}
            onChange={(event) => change({ name: event.target.value })}
            aria-invalid={Boolean(nameError) || undefined}
            disabled={saving}
          />
        </DetailRow>
        <DetailRow label={t("icon")} labelId={`${id}-icon`}>
          <IconChoice value={values.icon} onChange={(icon) => change({ icon })} labelledBy={`${id}-icon`} disabled={saving} />
        </DetailRow>
      </SettingsSection>
      <SettingsSection wide icon={Briefcase01Icon} title={t("weekend")}>
        <DetailRow
          label={t("weekendField")}
          htmlFor={`${id}-rule`}
          hint={
            <>
              <span>{t("daysOffHint")}</span>
              {values.weekendRule === "MANUAL_COMPENSATION" ? (
                <>
                  <span>{t("inLieuHint")}</span>
                  <span>{t("inLieuAsk")}</span>
                </>
              ) : <span>{t("recountHint")}</span>}
            </>
          }
        >
          <Select value={values.weekendRule} onValueChange={(rule) => change({ weekendRule: rule as WeekendRule })} disabled={saving}>
            <SelectTrigger id={`${id}-rule`} className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              {RULES.map((rule) => <SelectItem key={rule} value={rule}>{t(`rules.${rule}`)}</SelectItem>)}
            </SelectContent>
          </Select>
        </DetailRow>
      </SettingsSection>
    </>
  );
};

const CountryDetails: FC<{ calendar: HolidayCalendar }> = ({ calendar }) => {
  const t = useTranslations("holidays.details");
  const language = useDisplayLanguage();
  const locale = useDisplayLocale();
  const only = calendar.weekendOnly ? WEEKDAYS.indexOf(calendar.weekendOnly) : -1;
  // 2 January 2000 is a Sunday.
  const weekday = only < 0 ? null : new Intl.DateTimeFormat(locale, { weekday: "long" }).format(new Date(2000, 0, 2 + only));
  return (
    <SettingsSection wide icon={Calendar03Icon} title={t("calendar")}>
      <DetailRow label={t("name")}><Text>{calendar.name}</Text></DetailRow>
      <DetailRow label={t("holidays")}><Text>{t("kept")}</Text></DetailRow>
      <DetailRow
        label={t("weekend")}
        hint={
          <>
            <span>{t("lawHint", { country: calendar.countryCode ? countryName(calendar.countryCode, language) : calendar.name })}</span>
            <span>{t("copyHint")}</span>
          </>
        }
      >
        <Text>{t(`rules.${calendar.weekendRule}`)}</Text>
        {weekday && <p className="pl-[13px] text-hint text-tertiary">{t("ruleOnly", { weekday })}</p>}
        {calendar.weekendNote && <p className="pl-[13px] text-hint text-tertiary">{calendar.weekendNote}</p>}
      </DetailRow>
    </SettingsSection>
  );
};

const Text: FC<{ children: ReactNode }> = ({ children }) => <p className="pl-[13px] text-body text-primary">{children}</p>;

/** The ten icons as one choice: a single stop for Tab, the arrows move the pick. */
const IconChoice: FC<{
  value: HolidayCalendarIcon | null;
  onChange: (icon: HolidayCalendarIcon) => void;
  labelledBy: string;
  disabled: boolean;
}> = ({ value, onChange, labelledBy, disabled }) => {
  const t = useTranslations("holidays.details.icons");
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const count = HOLIDAY_CALENDAR_ICONS.length;
    const next = (index + step + count) % count;
    onChange(HOLIDAY_CALENDAR_ICONS[next]);
    (event.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
  };
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex flex-wrap gap-1 py-0.5">
      {HOLIDAY_CALENDAR_ICONS.map((icon, index) => {
        const picked = icon === value;
        return (
          <button
            key={icon}
            type="button"
            role="radio"
            aria-checked={picked}
            aria-label={t(icon)}
            disabled={disabled}
            tabIndex={picked || (value === null && index === 0) ? 0 : -1}
            onClick={() => onChange(icon)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "flex size-[30px] cursor-pointer items-center justify-center rounded-pill outline-none focus-visible:shadow-focus disabled:cursor-not-allowed",
              picked ? "border-2 border-accent bg-accent-subtle text-accent-text" : "bg-mist text-secondary hover:text-primary",
            )}
          >
            <Icon icon={CALENDAR_ICONS[icon]} size="sm" />
          </button>
        );
      })}
    </div>
  );
};
