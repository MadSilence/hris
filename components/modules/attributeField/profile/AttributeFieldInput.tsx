"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { HomeAddressFields, homeAddressOf, isHomeAddress } from "@/components/modules/homeAddress";
import { LanguagesAttributeEditor } from "@/components/modules/publicProfile/components/attribute";
import {
  UserPickerField,
  type PickedUser,
} from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { FieldValueInput } from "@/components/ui/FieldValueInput";
import type { Attribute } from "@/models/attribute/Attribute";
import { AttributeType } from "@/models/attribute/AttributeType";
import { parsePersonValue } from "@/models/attribute/attributeValue";
import { getObjectSchema } from "@/models/attribute/objectFields";
import { attributeDay } from "../reading/attributeDay";
import { CatalogSelect } from "./CatalogSelect";
import { DocumentPicker } from "./DocumentPicker";
import { ObjectRecordsEditor, SingleRecordEditor } from "./RecordsEditor";

/** A field of several inputs: each has its own label, and the group says which field they belong to. */
export const NamedGroup: React.FC<{ name: string; children: React.ReactNode }> = ({ name, children }) => (
  <div role="group" aria-label={name}>{children}</div>
);

/** The editor of one attribute's value on a person, by its type. */
export function AttributeFieldInput({
  attribute,
  rawValue,
  onChange,
  invalid = false,
  owner,
}: {
  attribute: Attribute;
  rawValue: unknown;
  onChange: (v: unknown) => void;
  /** Whose profile it is; without one it is the reader's own. */
  owner?: { id: string; name: string };
  /** The value is refused: the field takes the red border; the message under it is the row's. */
  invalid?: boolean;
}) {
  const tOrg = useTranslations("organization");
  const t = attribute.type;

  switch (t) {
    case AttributeType.COUNTRY:
    case AttributeType.LANGUAGE:
    case AttributeType.TIMEZONE:
    case AttributeType.CURRENCY:
      return (
        <CatalogSelect
          type={t}
          value={rawValue}
          onChange={onChange}
          aria-label={attribute.name}
          invalid={invalid}
          clearable={!attribute.required}
        />
      );

    case AttributeType.OBJECT:
      // A level is one of five, picked from a menu — free text would never match the bars.
      if (attribute.systemKey === "LANGUAGES") return <NamedGroup name={attribute.name}><LanguagesAttributeEditor value={rawValue} onChange={onChange} /></NamedGroup>;
      return (
        <NamedGroup name={attribute.name}>
          <ObjectRecordsEditor
            fields={getObjectSchema(t, attribute.objectFields)}
            value={rawValue}
            onChange={(records) => onChange(records)}
          />
        </NamedGroup>
      );

    case AttributeType.ADDRESS:
    case AttributeType.MONEY:
      if (isHomeAddress(attribute)) {
        return <NamedGroup name={attribute.name}><HomeAddressFields value={homeAddressOf(rawValue)} onChange={(address) => onChange([address])} /></NamedGroup>;
      }
      return (
        <NamedGroup name={attribute.name}>
          <SingleRecordEditor
            fields={getObjectSchema(t)}
            value={rawValue}
            start={t === AttributeType.MONEY && attribute.currency ? { currency: attribute.currency } : undefined}
            onChange={(records) => onChange(records)}
          />
        </NamedGroup>
      );

    case AttributeType.PERSON:
      return <PersonEditor label={attribute.name} invalid={invalid} rawValue={rawValue} onChange={onChange} placeholder={tOrg("profile.fields.pickPerson")}/>;

    case AttributeType.DOCUMENT:
      return <DocumentPicker rawValue={rawValue} onChange={onChange} owner={owner} label={attribute.name} clearable={!attribute.required} invalid={invalid} />;

    default:
      return (
        <FieldValueInput
          type={t}
          options={(attribute.options ?? []).map((o) => ({ id: o.id, label: o.value }))}
          value={t === AttributeType.DATE ? toInputDateValue(rawValue) : rawValue}
          onChange={onChange}
          aria-label={attribute.name}
          required={attribute.required}
          invalid={invalid}
        />
      );
  }
}

/**
 * The PERSON editor: read as `{id, name}`, written as the bare id — so after a pick the draft holds an id that names
 * nobody. The displayed person is derived from the value plus a memory of the last pick, never stored in its place,
 * so Cancel and a landed save show what the server says.
 */
function PersonEditor({
  label,
  invalid,
  rawValue,
  onChange,
  placeholder,
}: {
  label: string;
  invalid: boolean;
  rawValue: unknown;
  onChange: (v: unknown) => void;
  placeholder?: string;
}) {
  const [lastPicked, setLastPicked] = React.useState<PickedUser | null>(null);

  const resolved = parsePersonValue(rawValue);
  const id = resolved?.id ?? (typeof rawValue === "string" && rawValue ? rawValue : null);
  const picked: PickedUser | null = resolved
    ? { id: resolved.id, firstName: resolved.name }
    : id
      ? lastPicked?.id === id
        ? lastPicked
        : { id }
      : null;

  return (
    <UserPickerField
      aria-label={label}
      aria-invalid={invalid}
      value={picked}
      placeholder={placeholder}
      onChange={(u) => {
        setLastPicked(u);
        onChange(u?.id ?? null);
      }}
    />
  );
}

function toInputDateValue(raw: unknown): string {
  const d = attributeDay(raw);
  if (!d) return "";

  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const yyyy = d.getUTCFullYear();

  return `${yyyy}-${mm}-${dd}`;
}
