"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { FieldError } from "@/components/desact/field-error";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { useDisplayLanguage } from "@/lib/date";
import { countryCode, countryOptions } from "@/models/attribute/managedCatalogs";
import type { ObjectRecord } from "@/models/attribute/objectFields";
import { partOf } from "./homeAddress";

/** Parts the form no longer asks for: shown only to somebody who has them, so that nothing kept is out of sight. */
const KEPT_PARTS = ["line2", "region"] as const;

type Props = {
  value: ObjectRecord;
  /** The whole address, the parts the form does not show included: a save replaces it all. */
  onChange: (address: ObjectRecord) => void;
  /** The person's public holidays follow the country they pick. */
  countryGivesHolidays?: boolean;
  countryError?: string | null;
  disabled?: boolean;
};

export const HomeAddressFields: React.FC<Props> = ({ value, onChange, countryGivesHolidays, countryError, disabled }) => {
  const t = useTranslations("organization");
  const id = React.useId();
  const language = useDisplayLanguage();
  const stored = partOf(value, "country");
  const country = countryCode(stored) ?? stored;
  const options = React.useMemo(() => {
    const countries = countryOptions(language);
    // A country typed by hand before there was a list stays readable until another is picked.
    return country && !countries.some((o) => o.value === country) ? [{ value: country, label: country }, ...countries] : countries;
  }, [language, country]);
  // An emptied part keeps its field while the form is open, so a retyped value has where to go.
  const [atStart] = React.useState(() => KEPT_PARTS.filter((key) => partOf(value, key).trim()));
  const shows = (key: (typeof KEPT_PARTS)[number]) => atStart.includes(key) || partOf(value, key).trim() !== "";

  const text = (key: string, label: string) => (
    <div>
      <Label htmlFor={`${id}-${key}`}>{label}</Label>
      <Input
        id={`${id}-${key}`}
        value={partOf(value, key)}
        onChange={(event) => onChange({ ...value, [key]: event.target.value })}
        disabled={disabled}
      />
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Label htmlFor={`${id}-country`}>{t("objectFields.country")}</Label>
        <SearchableSelect
          id={`${id}-country`}
          aria-invalid={Boolean(countryError) || undefined}
          options={options}
          value={country || null}
          onChange={(code) => onChange({ ...value, country: code })}
          placeholder={t("profile.fields.pickCountry")}
          disabled={disabled}
        />
        {countryError ? (
          <FieldError>{countryError}</FieldError>
        ) : countryGivesHolidays ? (
          <p className="mt-1.5 text-hint text-tertiary">{t("homeAddress.countryHint")}</p>
        ) : null}
      </div>
      <div className="grid gap-x-3 gap-y-4 sm:grid-cols-2">
        {text("city", t("objectFields.city"))}
        {text("postalCode", t("objectFields.postalCode"))}
      </div>
      {text("line1", t("homeAddress.street"))}
      {shows("line2") && text("line2", t("objectFields.line2"))}
      {shows("region") && text("region", t("objectFields.region"))}
    </div>
  );
};
