"use client";

import { useId, type FC, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Briefcase01Icon, Calendar03Icon, Cancel01Icon, Delete02Icon, Link02Icon } from "@hugeicons/core-free-icons";
import { useCanAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/desact/select";
import { IconPicker } from "@/components/modules/publicHolidays/IconPicker";
import { useCalendarRemoval } from "@/components/modules/publicHolidays/data";
import { SettingsSaveRow, SettingsSection, SettingsSheet } from "@/components/ui/SettingsSheet";
import { cn } from "@/lib/cn";
import { useDisplayLanguage, useDisplayLocale, WEEKDAYS } from "@/lib/date";
import { countryName } from "@/models/attribute/managedCatalogs";
import {
  type HolidayCalendar,
  type WeekendRule,
} from "@/models/publicHolidays/holidayCalendars";
import { HOLIDAY_NAME_MAX } from "@/components/modules/publicHolidays/limits";
import { DetailRow } from "./DetailRow";
import { FeedLinkRow } from "./FeedLinkRow";
import type { DetailsDraft } from "./useDetailsDraft";
import { useDaysOffWeek } from "./yearOfHolidays";

const RULES: WeekendRule[] = ["NONE", "NEXT_WORKING_DAY", "PREVIOUS_WORKING_DAY", "NEAREST_WORKING_DAY", "MANUAL_COMPENSATION"];
const EVERY_DAY_OFF = "EVERY";

/** "Sunday" for `SUNDAY`; 2 January 2000 is one. */
const weekdayName = (day: string, locale: string | undefined) =>
  new Intl.DateTimeFormat(locale, { weekday: "long" }).format(new Date(2000, 0, 2 + WEEKDAYS.indexOf(day)));

/** The calendar's own settings. A country's calendar follows its law, so only its link and its removal are for anyone here. */
export const DetailsTab: FC<{ calendar: HolidayCalendar; draft: DetailsDraft; onRemove: () => void }> = ({ calendar, draft, onRemove }) => {
  const t = useTranslations("holidays.details");
  const tCommon = useTranslations("common");
  const tRemove = useTranslations("holidays.remove");
  const canRemove = useCanAccess("ORG.PUBLIC_HOLIDAY_CALENDAR", "MANAGE");
  const removal = useCalendarRemoval(canRemove ? calendar.id : null);
  const keeps = removal.data?.keeps;

  return (
    <SettingsSheet>
      {calendar.official ? <CountryDetails calendar={calendar} /> : <OwnDetails draft={draft} />}
      <SettingsSection wide icon={Link02Icon} title={t("app")}>
        <FeedLinkRow calendarId={calendar.id} />
      </SettingsSection>
      {canRemove && (
        <SettingsSection wide icon={calendar.official ? Cancel01Icon : Delete02Icon} title={calendar.official ? t("remove") : t("delete")}>
          <Line
            text={
              keeps === "COMPANY_CALENDAR" ? tRemove("isCompanys")
                : keeps ? tRemove("countryInUse", { name: calendar.name })
                : calendar.official ? t("removeText", { country: calendar.name })
                : t("deleteText", { count: calendar.peopleCount ?? 0 })
            }
          >
            {!keeps && (
              <Button type="button" variant={calendar.official ? "secondary" : "destructive"} disabled={removal.isLoading} onClick={onRemove}>
                {calendar.official ? tCommon("actions.remove") : tCommon("actions.delete")}
              </Button>
            )}
          </Line>
        </SettingsSection>
      )}
      {!calendar.official && (
        <SettingsSaveRow dirty={draft.dirty} saving={draft.saving} error={draft.error} onSave={() => void draft.save()} />
      )}
    </SettingsSheet>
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
  const locale = useDisplayLocale();
  const daysOff = useDaysOffWeek();
  const { weekendOnly } = values;
  const weekdays = weekendOnly && !daysOff.includes(weekendOnly) ? [...daysOff, weekendOnly] : daysOff;
  return (
    <>
      <SettingsSection wide icon={Calendar03Icon} title={t("calendar")}>
        <DetailRow label={t("name")} htmlFor={`${id}-name`} error={nameError}>
          <Input
            id={`${id}-name`}
            value={values.name}
            maxLength={HOLIDAY_NAME_MAX}
            onChange={(event) => change({ name: event.target.value })}
            aria-invalid={Boolean(nameError) || undefined}
            disabled={saving}
          />
        </DetailRow>
        <DetailRow label={t("icon")} labelId={`${id}-icon`}>
          <IconPicker value={values.icon} onChange={(icon) => change({ icon })} labelledBy={`${id}-icon`} disabled={saving} />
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
        {values.weekendRule !== "NONE" && (
          <DetailRow label={t("onlyField")} htmlFor={`${id}-only`}>
            <Select
              value={weekendOnly ?? EVERY_DAY_OFF}
              onValueChange={(day) => change({ weekendOnly: day === EVERY_DAY_OFF ? null : day })}
              disabled={saving}
            >
              <SelectTrigger id={`${id}-only`} className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value={EVERY_DAY_OFF}>{t("everyDayOff")}</SelectItem>
                {weekdays.map((day) => <SelectItem key={day} value={day}>{t("onlyOn", { weekday: weekdayName(day, locale) })}</SelectItem>)}
              </SelectContent>
            </Select>
          </DetailRow>
        )}
      </SettingsSection>
    </>
  );
};

const CountryDetails: FC<{ calendar: HolidayCalendar }> = ({ calendar }) => {
  const t = useTranslations("holidays.details");
  const language = useDisplayLanguage();
  const locale = useDisplayLocale();
  const weekday = calendar.weekendOnly && weekdayName(calendar.weekendOnly, locale);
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
