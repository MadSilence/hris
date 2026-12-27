"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/desact/input";
import { Textarea } from "@/components/desact/textarea";
import { CatalogOptionsSelect } from "@/components/ui/CatalogOptionsSelect";
import { Combobox } from "@/components/ui/Combobox";
import { DatePicker } from "@/components/ui/DatePicker";
import { DecimalInput } from "@/components/ui/DecimalInput";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import type { AttributeType } from "@/models/attribute/AttributeType";
import { parseCheckboxValue, sameOptionId } from "@/models/attribute/attributeValue";

/** A single choice of this many options or fewer is a segmented control, not a dropdown. */
const SEGMENTED_MAX = 3;

type Props = {
  /** The attribute's type; one with no editor of its own here is a line of text. */
  type: string | null;
  options?: { id: string; label: string }[];
  value: unknown;
  /** Yes / No comes as "true" or "false"; a value taken away as an empty text. */
  onChange: (value: unknown) => void;
  id?: string;
  "aria-label": string;
  /** The field must hold a value: nothing in it offers to take the value away. */
  required?: boolean;
  invalid?: boolean;
  disabled?: boolean;
};

/**
 * The editor of a plain field, one for the profile, a task that asks for fields and a bulk edit. It reads nothing but
 * its props, so it also stands on the joiner's public page.
 */
export const FieldValueInput: React.FC<Props> = ({ type, options = [], value, onChange, id, "aria-label": label, required = false, invalid = false, disabled = false }) => {
  const tOrg = useTranslations("organization");
  const tCommon = useTranslations("common");
  const text = value == null ? "" : String(value);
  const common = { id, disabled, "aria-label": label, "aria-invalid": invalid || undefined };
  const clear = required ? undefined : () => onChange("");

  switch (type) {
    case "LONG_TEXT":
      return <Textarea {...common} value={text} onChange={(e) => onChange(e.currentTarget.value)} className="min-h-24" />;

    case "COUNTRY":
    case "LANGUAGE":
    case "TIMEZONE":
    case "CURRENCY":
      return (
        <CatalogOptionsSelect
          id={id}
          type={type as AttributeType}
          value={text}
          onChange={(v) => onChange(v ?? "")}
          aria-label={label}
          invalid={invalid}
          disabled={disabled}
          clearable={!required}
        />
      );

    case "NUMBER":
      return <DecimalInput {...common} value={text} onValueChange={onChange} />;

    case "DATE":
      return (
        <DatePicker id={id} disabled={disabled} ariaLabel={label} invalid={invalid} value={text.slice(0, 10)} onChange={onChange} clearable={!required} />
      );

    case "SELECT":
      // Up to three options are read at a glance, so they are all on show.
      return options.length > 0 && options.length <= SEGMENTED_MAX ? (
        <SegmentedControl
          options={options.map((o) => ({ value: o.id, label: o.label }))}
          value={options.find((o) => sameOptionId(o.id, text))?.id ?? null}
          onChange={onChange}
          onClear={clear}
          aria-label={label}
          disabled={disabled}
          fill={false}
        />
      ) : (
        <SearchableSelect
          {...common}
          options={options.map((o) => ({ value: o.id, label: o.label }))}
          value={text || null}
          onChange={(v) => onChange(v ?? "")}
          placeholder={tOrg("profile.fields.selectPlaceholder")}
          clearable={!required}
        />
      );

    case "MULTI_SELECT":
      return (
        <Combobox
          id={id}
          disabled={disabled}
          invalid={invalid}
          multiple
          chips
          aria-label={label}
          options={options.map((o) => ({ value: o.id, label: o.label }))}
          value={(value == null || value === "" ? [] : Array.isArray(value) ? value : [value]).map(String)}
          onChange={onChange}
          placeholder={tOrg("profile.fields.pickAny")}
        />
      );

    case "CHECKBOX":
      return (
        <SegmentedControl
          options={[
            { value: "true", label: tCommon("values.yes") },
            { value: "false", label: tCommon("values.no") },
          ]}
          value={text === "" ? null : parseCheckboxValue(value) ? "true" : "false"}
          onChange={onChange}
          onClear={clear}
          aria-label={label}
          disabled={disabled}
          fill={false}
        />
      );

    default:
      return (
        <Input
          {...common}
          type={type === "EMAIL" ? "email" : type === "PHONE" ? "tel" : "text"}
          inputMode={type === "URL" ? "url" : undefined}
          value={text}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
};
