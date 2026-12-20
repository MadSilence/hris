"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/desact/select";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { offsetOf, timeZoneChoices } from "@/lib/timeZones";
import { LANGUAGE_NAMES, languagesOffered } from "@/i18n/locales";

/** Not the shared `NONE_VALUE`: "follow the company" is a real answer here, not an absence. */
export const FOLLOW_COMPANY = "__company__";

/**
 * A person's time zone: "same as the company" or one of a short list of real zones written as offsets. Shared by the
 * preferences page and the welcome's last step. `null` is "follow the company".
 */
export function TimeZoneSelect({
  id,
  value,
  onChange,
  companyTimeZone,
  disabled,
  valueAlone = false,
}: {
  id: string;
  value: string | null;
  onChange: (zone: string | null) => void;
  companyTimeZone: string | undefined;
  disabled?: boolean;
  /** The closed field reads the company's own zone rather than "Same as the company". */
  valueAlone?: boolean;
}) {
  const t = useTranslations("firstRun");
  const options = React.useMemo(() => {
    const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return [
      {
        value: FOLLOW_COMPANY,
        label: companyTimeZone
          ? t("preferences.timeZone.followCompanyWithOffset", { offset: offsetOf(companyTimeZone).text })
          : t("preferences.timeZone.followCompany"),
        keywords: companyTimeZone ?? "",
      },
      // A short list of real zones written as offsets — see `lib/timeZones` for why the value stays
      // a zone. The person's own stored zone is kept even when it is not one of the offered ones.
      ...timeZoneChoices(value).map((choice) => ({
        value: choice.zone,
        label: choice.label,
        keywords: choice.keywords,
        hint: choice.zone === browserZone ? t("preferences.timeZone.thisDevice") : undefined,
      })),
    ];
  }, [companyTimeZone, value, t]);

  return (
    // Searchable, not a plain Select: a reader who knows they are in Warsaw should type it rather than scroll.
    <SearchableSelect
      id={id}
      options={options}
      value={value ?? FOLLOW_COMPANY}
      onChange={(v) => onChange(v === FOLLOW_COMPANY || v === null ? null : v)}
      clearable={false}
      disabled={disabled}
      displayLabel={valueAlone && !value && companyTimeZone ? timeZoneChoices(companyTimeZone).find((choice) => choice.zone === companyTimeZone)?.label : undefined}
    />
  );
}

/**
 * A person's own language. With `followLabel` the first option is "same as the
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
  return (
    <Select
      value={value ?? FOLLOW_COMPANY}
      onValueChange={(v) => onChange(v === FOLLOW_COMPANY ? null : v)}
      disabled={disabled}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {followLabel && <SelectItem value={FOLLOW_COMPANY}>{followLabel}</SelectItem>}
        {languagesOffered(value).map((code) => (
          <SelectItem key={code} value={code}>{LANGUAGE_NAMES[code]}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
