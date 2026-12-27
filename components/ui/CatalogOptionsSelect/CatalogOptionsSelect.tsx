"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { useDisplayLanguage } from "@/lib/date";
import { AttributeType } from "@/models/attribute/AttributeType";
import { countryCode, countryCodeOf, getCatalogOptions } from "@/models/attribute/managedCatalogs";

export type CatalogOptionsSelectProps = {
  type: AttributeType;
  value: unknown;
  onChange: (value: string | null) => void;
  "aria-label": string;
  id?: string;
  invalid?: boolean;
  disabled?: boolean;
  clearable?: boolean;
  placeholder?: string;
  findLabel?: string;
  className?: string;
};

/**
 * A country, a language, a time zone or a currency picked from what the browser knows. It asks the server nothing, so it
 * also stands on the joiner's public page; signed in, `CatalogSelect` reads the currencies the backend allows first.
 */
export const CatalogOptionsSelect: React.FC<CatalogOptionsSelectProps> = ({ type, value, invalid = false, placeholder, ...select }) => {
  const t = useTranslations("organization");
  const language = useDisplayLanguage();
  const options = getCatalogOptions(type, language);
  const text = value == null ? "" : String(value);
  // An address keeps its country by code, the list offers names.
  const code = type === AttributeType.COUNTRY ? countryCode(text) : null;
  const picked = code ? options.find((one) => countryCode(one.value) === code)?.value : text;
  return (
    <SearchableSelect
      {...select}
      aria-invalid={invalid || undefined}
      options={type === AttributeType.COUNTRY
        ? options.map((o) => ({ ...o, icon: <CountryFlag countryCode={countryCodeOf(o.value)} /> }))
        : options}
      value={picked || null}
      placeholder={placeholder ?? (type === AttributeType.COUNTRY
        ? t("profile.fields.pickCountry")
        : type === AttributeType.CURRENCY
          ? t("profile.fields.pickCurrency")
          : t("profile.fields.selectPlaceholder"))}
    />
  );
};
