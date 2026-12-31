"use client";

import { FC } from "react";
import { useTranslations } from "next-intl";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import { Button } from "@/components/desact/button";
import { FieldMark } from "@/components/ui/RequiredLabel";
import type { ObjectFieldDef, ObjectRecord } from "@/models/attribute/objectFields";
import { asRecords } from "../reading/RecordsView";
import { GroupFieldEditor } from "./GroupFieldEditor";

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
              <FieldMark required={Boolean(f.required)} />
            </span>
            <GroupFieldEditor field={f} label={label} value={record[f.key]} onChange={(v) => onChange({ ...record, [f.key]: v })} />
          </div>
        );
      })}
    </div>
  );
};

/* ── Repeatable OBJECT (list of records) ─────────────────────────────── */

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
              aria-label={tCommon("actions.removeNamed", { label: String(i + 1) })}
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
