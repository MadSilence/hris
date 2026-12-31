"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/desact/input";
import { SettingsField } from "@/components/ui/SettingsSheet";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { useDisplayLanguage } from "@/lib/date";
import { countryOptions } from "@/models/attribute/managedCatalogs";
import type { AddressValues } from "./address";

/** An address, every part of it optional. */
export const AddressFields: React.FC<{
  value: AddressValues;
  onChange: (part: Partial<AddressValues>) => void;
  errors: Record<string, string>;
  disabled?: boolean;
}> = ({ value, onChange, errors, disabled }) => {
  const t = useTranslations("structure.places");
  const id = React.useId();
  const language = useDisplayLanguage();
  const countries = React.useMemo(() => countryOptions(language), [language]);

  const text = (part: Exclude<keyof AddressValues, "country">, max: number) => (
    <SettingsField label={t(part)} required={false} htmlFor={`${id}-${part}`} error={errors[part]}>
      <Input
        id={`${id}-${part}`}
        value={value[part]}
        maxLength={max}
        onChange={(event) => onChange({ [part]: event.target.value })}
        aria-invalid={Boolean(errors[part]) || undefined}
        disabled={disabled}
      />
    </SettingsField>
  );

  return (
    <>
      <SettingsField label={t("country")} required={false} htmlFor={`${id}-country`} error={errors.country}>
        <SearchableSelect
          id={`${id}-country`}
          options={countries}
          value={value.country || null}
          onChange={(country) => onChange({ country: country ?? "" })}
          placeholder={t("pickCountry")}
          findLabel={t("findCountry")}
          disabled={disabled}
        />
      </SettingsField>
      <div className="grid gap-4 sm:grid-cols-2">
        {text("city", 120)}
        {text("postCode", 50)}
        {text("street", 200)}
        {text("building", 50)}
      </div>
    </>
  );
};
