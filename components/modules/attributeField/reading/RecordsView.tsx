"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { AttributeType } from "@/models/attribute/AttributeType";
import type { ObjectFieldDef, ObjectRecord } from "@/models/attribute/objectFields";
import { useAttributeText } from "./useAttributeText";

export function asRecords(value: unknown): ObjectRecord[] {
  return Array.isArray(value) ? (value as ObjectRecord[]) : [];
}

/** One field of a group's record, read; null when it holds nothing. A number reads as it was typed. */
export const useGroupFieldText = () => {
  const textOf = useAttributeText();
  return (field: ObjectFieldDef, value: unknown): string | null => {
    const text = value == null ? "" : String(value).trim();
    if (!text) return null;
    return field.type === AttributeType.NUMBER ? text : textOf(field.type, text);
  };
};

const RecordFieldsView: FC<{ fields: ObjectFieldDef[]; record: ObjectRecord }> = ({ fields, record }) => {
  const t = useTranslations("organization");
  const textOf = useGroupFieldText();
  return (
    <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
      {fields.map((f) => (
        // Wraps inside its cell: a label and a value wider than a half column pushed the profile into a sideways scroll.
        <div key={f.key} className="flex min-w-0 flex-wrap gap-x-2 text-body">
          <dt className="text-tertiary">{f.labelKey ? t(f.labelKey) : f.label}:</dt>
          <dd className="min-w-0 break-words text-primary">{textOf(f, record[f.key])}</dd>
        </div>
      ))}
    </dl>
  );
};

export const ObjectRecordsView: FC<{ fields: ObjectFieldDef[]; value: unknown }> = ({ fields, value }) => {
  const tCommon = useTranslations("common");
  const records = asRecords(value);
  if (records.length === 0) return <span className="text-tertiary">{tCommon("values.none")}</span>;
  return (
    <div className="space-y-2">
      {records.map((rec, i) => (
        <div key={i} className="rounded-control border border-divider px-3 py-2">
          <RecordFieldsView fields={fields} record={rec} />
        </div>
      ))}
    </div>
  );
};
