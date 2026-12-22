"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/desact/input";
import { Switch } from "@/components/desact/switch";
import { Textarea } from "@/components/desact/textarea";
import { useAllowedCurrencies } from "@/components/modules/currencies/hooks";
import { DatePicker } from "@/components/ui/DatePicker";
import { DecimalInput } from "@/components/ui/DecimalInput";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { useDateFormatter, useDisplayLanguage } from "@/lib/date";
import { AttributeType } from "@/models/attribute";
import { catalogLabel, getCatalogOptions, isManagedCatalogType } from "@/models/attribute/managedCatalogs";
import type { ObjectFieldDef } from "@/models/attribute/objectFields";

const textOf = (value: unknown): string => (value == null ? "" : String(value));

/** One field of a group's record, edited by its kind. */
export const GroupFieldEditor: React.FC<{
  field: ObjectFieldDef;
  label: string;
  value: unknown;
  onChange: (value: unknown) => void;
}> = ({ field, label, value, onChange }) => {
  const language = useDisplayLanguage();
  // A currency's options are the backend's list: read once, handed to the catalogue.
  useAllowedCurrencies();
  const text = textOf(value);
  if (isManagedCatalogType(field.type)) {
    return <SearchableSelect aria-label={label} options={getCatalogOptions(field.type, language)} value={text || null} onChange={onChange} />;
  }
  switch (field.type) {
    case AttributeType.SELECT: {
      const words = field.options ?? [];
      // A word taken off the list since stays what the record says until it is changed.
      const all = text && !words.includes(text) ? [text, ...words] : words;
      return (
        <SearchableSelect
          aria-label={label}
          options={all.map((word) => ({ value: word, label: word }))}
          value={text || null}
          onChange={onChange}
        />
      );
    }
    case AttributeType.NUMBER:
      return <DecimalInput aria-label={label} value={text} onValueChange={onChange} />;
    case AttributeType.DATE:
      return <DatePicker ariaLabel={label} value={text} onChange={(next) => onChange(next || null)} />;
    case AttributeType.CHECKBOX:
      return <Switch aria-label={label} checked={text === "true"} onCheckedChange={(on) => onChange(String(on))} />;
    case AttributeType.LONG_TEXT:
      return <Textarea aria-label={label} value={text} onChange={(event) => onChange(event.currentTarget.value)} className="min-h-[76px]" />;
    default:
      return (
        <Input
          aria-label={label}
          type={field.type === AttributeType.EMAIL ? "email" : field.type === AttributeType.PHONE ? "tel" : "text"}
          value={text}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
      );
  }
};

/** One field of a group's record, read; null when it holds nothing. */
export const useGroupFieldText = () => {
  const tCommon = useTranslations("common");
  const language = useDisplayLanguage();
  const formatDate = useDateFormatter();
  return (field: ObjectFieldDef, value: unknown): string | null => {
    const text = textOf(value).trim();
    if (!text) return null;
    if (isManagedCatalogType(field.type)) return catalogLabel(field.type, text, language);
    if (field.type === AttributeType.DATE) return formatDate(text, { style: "medium" });
    if (field.type === AttributeType.CHECKBOX) return text === "true" ? tCommon("values.yes") : tCommon("values.no");
    return text;
  };
};
