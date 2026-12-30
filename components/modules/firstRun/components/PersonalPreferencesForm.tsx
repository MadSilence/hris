"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { currentZoneName, offsetOf, timeZoneChoices, timeZoneLabel } from "@/lib/timeZones";
import { LANGUAGE_NAMES, languagesOffered } from "@/i18n/locales";

/** Not the shared `NONE_VALUE`: "follow the company" is a real answer here, not an absence. */
export const FOLLOW_COMPANY = "__company__";

/**
 * A person's time zone: "same as the company" or any real zone, a short list of them until something is typed. Shared
 * by the preferences page and the welcome's last step. `null` is "follow the company".
 */
export function TimeZoneSelect({
  id,
  value,
  onChange,
  companyTimeZone,
  disabled,
  valueAlone = false,
  closedLabel,
}: {
  id: string;
  value: string | null;
  onChange: (zone: string | null) => void;
  companyTimeZone: string | undefined;
  disabled?: boolean;
  /** The closed field reads the company's own zone rather than "Same as the company". */
  valueAlone?: boolean;
  /** What the closed field reads, over the option's own label. */
  closedLabel?: string;
}) {
  const t = useTranslations("firstRun");
  const options = React.useMemo(() => {
    const browserZone = currentZoneName(Intl.DateTimeFormat().resolvedOptions().timeZone);
    return [
      {
        value: FOLLOW_COMPANY,
        label: companyTimeZone
          ? t("preferences.timeZone.followCompanyWithOffset", { offset: offsetOf(companyTimeZone).text })
          : t("preferences.timeZone.followCompany"),
        keywords: companyTimeZone ?? "",
        special: true,
      },
      ...timeZoneChoices(value).map((choice) => ({
        value: choice.zone,
        label: choice.label,
        keywords: choice.keywords,
        searchOnly: choice.searchOnly,
        hint: choice.zone === browserZone ? t("preferences.timeZone.thisDevice") : undefined,
      })),
    ];
  }, [companyTimeZone, value, t]);

  return (
    <SearchableSelect
      id={id}
      options={options}
      value={value ?? FOLLOW_COMPANY}
      onChange={(v) => onChange(v === FOLLOW_COMPANY || v === null ? null : v)}
      findLabel={t("preferences.timeZone.find")}
      clearable={false}
      disabled={disabled}
      displayLabel={closedLabel ?? (valueAlone && !value && companyTimeZone ? timeZoneLabel(companyTimeZone) : undefined)}
    />
  );
}

/**
 * A person's own language. With `followLabel` the last option is "same as the
 * company" (`null`); without it the list is the languages alone, preset to the one in effect.
 */
export function LanguageSelect({
  id,
  value,
  onChange,
  followLabel,
  disabled,
}: {
  id: string;
  value: string | null;
  onChange: (language: string | null) => void;
  followLabel?: string;
  disabled?: boolean;
}) {
  const t = useTranslations("firstRun");
  return (
    <SearchableSelect
      id={id}
      options={[
        ...languagesOffered(value).map((code) => ({ value: code, label: LANGUAGE_NAMES[code] })),
        ...(followLabel ? [{ value: FOLLOW_COMPANY, label: followLabel, special: true }] : []),
      ]}
      value={value ?? FOLLOW_COMPANY}
      onChange={(v) => v && onChange(v === FOLLOW_COMPANY ? null : v)}
      findLabel={t("preferences.language.find")}
      clearable={false}
      disabled={disabled}
    />
  );
}
