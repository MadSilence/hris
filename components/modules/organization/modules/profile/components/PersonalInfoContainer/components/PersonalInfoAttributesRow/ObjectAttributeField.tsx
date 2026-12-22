"use client";

import { FC } from "react";
import { useTranslations } from "next-intl";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import { Button } from "@/components/desact/button";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import { ObjectFieldDef, ObjectRecord } from "@/models/attribute/objectFields";
import { GroupFieldEditor, useGroupFieldText } from "./GroupField";

function asRecords(value: unknown): ObjectRecord[] {
  return Array.isArray(value) ? (value as ObjectRecord[]) : [];
}

/** One record's fields, side by side. */
const RecordFieldsEditor: FC<{
  fields: ObjectFieldDef[];
  record: ObjectRecord;
  onChange: (record: ObjectRecord) => void;
}> = ({ fields, record, onChange }) => {
  const t = useTranslations("organization");
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {fields.map((f) => {
        const label = f.labelKey ? t(f.labelKey) : f.label;
        return (
          <div key={f.key} className="space-y-1">
            <span aria-hidden className="text-hint text-primary">
              {label}
              {f.required && <RequiredMark />}
            </span>
            <GroupFieldEditor field={f} label={label} value={record[f.key]} onChange={(v) => onChange({ ...record, [f.key]: v })} />
          </div>
        );
      })}
    </div>
  );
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

/* ── Repeatable OBJECT (list of records) ─────────────────────────────── */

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

export const ObjectRecordsEditor: FC<{
  fields: ObjectFieldDef[];
  value: unknown;
  onChange: (records: ObjectRecord[]) => void;
}> = ({ fields, value, onChange }) => {
  const tCommon = useTranslations("common");
  const records = asRecords(value);
  return (
    <div className="space-y-3">
      {records.map((rec, i) => (
        <div key={i} className="space-y-2 rounded-control border border-divider p-3">
          <RecordFieldsEditor
            fields={fields}
            record={rec}
            onChange={(r) => onChange(records.map((x, idx) => (idx === i ? r : x)))}
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onChange(records.filter((_, idx) => idx !== i))}
              className="flex items-center gap-1 text-hint text-tertiary hover:text-danger-text"
            >
              <Icon icon={Delete02Icon} size="sm" />
              {tCommon("actions.remove")}
            </button>
          </div>
        </div>
      ))}
      <Button glyph="add" type="button" variant="secondary" size="sm" onClick={() => onChange([...records, {}])}>
        {tCommon("actions.add")}
      </Button>
    </div>
  );
};

/* ── Single-record composites (ADDRESS, MONEY) ───────────────────────── */

export const SingleRecordView: FC<{ fields: ObjectFieldDef[]; value: unknown }> = ({ fields, value }) => {
  const tCommon = useTranslations("common");
  const record = asRecords(value)[0];
  const isEmpty = !record || fields.every((f) => record[f.key] == null || record[f.key] === "");
  if (isEmpty) return <span className="text-tertiary">{tCommon("values.notSet")}</span>;
  return <RecordFieldsView fields={fields} record={record} />;
};

export const SingleRecordEditor: FC<{
  fields: ObjectFieldDef[];
  value: unknown;
  onChange: (records: ObjectRecord[]) => void;
  /** What an empty record starts with. */
  start?: ObjectRecord;
}> = ({ fields, value, onChange, start }) => {
  const record = asRecords(value)[0] ?? start ?? {};
  return <RecordFieldsEditor fields={fields} record={record} onChange={(r) => onChange([r])} />;
};
