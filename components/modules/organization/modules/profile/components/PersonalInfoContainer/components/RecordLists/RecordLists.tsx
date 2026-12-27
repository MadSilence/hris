"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Add01Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { DatePicker } from "@/components/ui/DatePicker";
import { DecimalInput } from "@/components/ui/DecimalInput";
import { useDateFormatter } from "@/lib/date";
import type { ObjectFieldDef, ObjectRecord } from "@/models/attribute/objectFields";
import { GroupFieldEditor } from "@/components/modules/attributeField/profile";
import { useGroupFieldText } from "@/components/modules/attributeField/reading";
import { RecordRow, SectionGroupLine } from "../SectionCard";

/*
 * The lists noddo seeds into a record — emergency contacts, education, certificates — read and edited as the entries
 * they are, not as the generic boxes of a company's own list. Their parts are known by key, so the words are the
 * screen's.
 */

export const recordsOf = (value: unknown): ObjectRecord[] => (Array.isArray(value) ? (value as ObjectRecord[]) : []);

const text = (record: ObjectRecord, key: string): string => {
  const value = record[key];
  return value == null ? "" : String(value).trim();
};

/** The part as it is being typed: trimming it would swallow the space before the next word. */
const typed = (record: ObjectRecord, key: string): string => (record[key] == null ? "" : String(record[key]));

const withPart = (records: ObjectRecord[], index: number, key: string, value: unknown): ObjectRecord[] =>
  records.map((record, i) => (i === index ? { ...record, [key]: value } : record));

const without = (records: ObjectRecord[], index: number) => records.filter((_, i) => i !== index);

const AddLink: React.FC<{ label: string; onClick: () => void }> = ({ label, onClick }) => (
  <button type="button" onClick={onClick} className="inline-flex items-center gap-1.5 text-body font-medium text-accent-text hover:underline">
    <Icon icon={Add01Icon} className="size-4"/>
    {label}
  </button>
);

const RemoveIcon: React.FC<{ label: string; onClick: () => void }> = ({ label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    className="grid size-10 shrink-0 place-items-center text-tertiary hover:text-danger-text"
  >
    <Icon icon={Delete02Icon} className="size-4"/>
  </button>
);

/* ── Emergency contacts: the whole card ─────────────────────────────────── */

/** Known by key whatever stands beside them: the contact's own line. */
const HEAD = ["name", "relationship"];
const CONTACT_WORDS = ["name", "relationship", "phone", "email", "comment"] as const;
type ContactWord = (typeof CONTACT_WORDS)[number];

/** noddo's own fields are named by the screen, the company's by the company. */
const useContactLabel = () => {
  const t = useTranslations("organization");
  return (field: ObjectFieldDef): string =>
    field.builtIn && CONTACT_WORDS.includes(field.key as ContactWord)
      ? t(`profile.record.contact.${field.key as ContactWord}`)
      : field.label;
};

type ContactFields = {
  /** What a contact holds, in the company's order. */
  fields: ObjectFieldDef[];
};

/**
 * Each contact: the name with the relationship under it on the left, then its other fields. An editor sees "Add" on a
 * part left empty, which opens Edit.
 */
export const EmergencyContactsView: React.FC<ContactFields & { value: unknown; onAdd?: () => void }> = ({ fields, value, onAdd }) => {
  const tCommon = useTranslations("common");
  const labelOf = useContactLabel();
  const textOf = useGroupFieldText();
  const contacts = recordsOf(value);
  const parts = fields.filter((field) => !HEAD.includes(field.key));
  return (
    <>
      {contacts.map((contact, index) => (
        <React.Fragment key={index}>
          {index > 0 && <SectionGroupLine/>}
          <div className="grid grid-cols-[210px_minmax(0,1fr)] items-start gap-4 py-2.5 text-record @max-[900px]/page:grid-cols-[minmax(7rem,40%)_minmax(0,1fr)]">
            <span className="flex min-w-0 flex-col [overflow-wrap:anywhere]">
              <b className="font-medium text-primary">{text(contact, "name")}</b>
              {text(contact, "relationship") && <span className="text-tertiary">{text(contact, "relationship")}</span>}
            </span>
            <dl className="grid grid-cols-[minmax(90px,auto)_minmax(0,1fr)] gap-x-3 gap-y-3">
              {parts.map((field) => {
                const shown = textOf(field, contact[field.key]);
                if (!shown && !onAdd) return null;
                return (
                  <React.Fragment key={field.key}>
                    <dt className="text-secondary">{labelOf(field)}</dt>
                    <dd className="min-w-0 font-medium text-primary [overflow-wrap:anywhere] whitespace-pre-wrap">
                      {shown || (
                        <button type="button" onClick={onAdd} className="font-medium text-accent-text hover:underline">
                          {tCommon("actions.add")}
                        </button>
                      )}
                    </dd>
                  </React.Fragment>
                );
              })}
            </dl>
          </div>
        </React.Fragment>
      ))}
    </>
  );
};

export const EmergencyContactsEditor: React.FC<ContactFields & { value: unknown; onChange: (records: ObjectRecord[]) => void }> = ({
  fields,
  value,
  onChange,
}) => {
  const t = useTranslations("organization");
  const labelOf = useContactLabel();
  const contacts = recordsOf(value);
  return (
    <>
      {contacts.map((contact, index) => (
        <React.Fragment key={index}>
          {index > 0 && <SectionGroupLine/>}
          {fields.map((field) => (
            <RecordRow key={field.key} label={labelOf(field)} state="edit" required={field.required}>
              <GroupFieldEditor
                field={field}
                label={labelOf(field)}
                value={contact[field.key]}
                onChange={(next) => onChange(withPart(contacts, index, field.key, next))}
              />
            </RecordRow>
          ))}
          <div className="flex justify-end pb-2">
            <button
              type="button"
              onClick={() => onChange(without(contacts, index))}
              className="inline-flex items-center gap-1.5 text-body font-medium text-secondary hover:text-danger-text"
            >
              <Icon icon={Delete02Icon} className="size-4"/>
              {t("profile.record.contact.remove")}
            </button>
          </div>
        </React.Fragment>
      ))}
      {contacts.length > 0 && <SectionGroupLine/>}
      <div className="py-2">
        <AddLink label={t("profile.record.contact.add")} onClick={() => onChange([...contacts, {}])}/>
      </div>
    </>
  );
};

/* ── Education and certificates: entries inside a row ──────────────────── */

export type EntryListKind = "education" | "certificates";

/** One entry: its name, and a quieter line under it. */
const Entry: React.FC<{ name: string; details: string }> = ({ name, details }) => (
  <div className="flex min-w-0 flex-col">
    <span className="font-medium text-primary">{name}</span>
    {details && <span className="text-body font-normal text-secondary">{details}</span>}
  </div>
);

export const EntryListView: React.FC<{ kind: EntryListKind; value: unknown }> = ({ kind, value }) => {
  const t = useTranslations("organization");
  const formatDate = useDateFormatter();
  const entries = recordsOf(value);
  return (
    <div className="flex flex-col gap-3">
      {entries.map((entry, index) => {
        if (kind === "education") {
          const degree = [text(entry, "degree"), text(entry, "field")].filter(Boolean).join(", ");
          return (
            <Entry
              key={index}
              name={text(entry, "institution")}
              details={[degree, text(entry, "graduatedIn")].filter(Boolean).join(" · ")}
            />
          );
        }
        const validUntil = text(entry, "validUntil");
        return (
          <Entry
            key={index}
            name={text(entry, "name")}
            details={validUntil
              ? t("profile.record.certificate.validUntilDate", { date: formatDate(validUntil, { style: "medium" }) })
              : t("profile.record.certificate.noEndDate")}
          />
        );
      })}
    </div>
  );
};

export const EntryListEditor: React.FC<{
  kind: EntryListKind;
  value: unknown;
  onChange: (records: ObjectRecord[]) => void;
}> = ({ kind, value, onChange }) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const entries = recordsOf(value);
  const set = (index: number, key: string) => (next: unknown) => onChange(withPart(entries, index, key, next));
  const remove = (index: number) => () => onChange(without(entries, index));
  const nameToRemove = (entry: ObjectRecord, key: string, index: number) =>
    tCommon("actions.removeNamed", { label: typed(entry, key) || String(index + 1) });

  return (
    <div className="flex flex-col gap-3">
      {entries.map((entry, index) => (
        <React.Fragment key={index}>
          {index > 0 && <div aria-hidden className="h-px bg-divider"/>}
          {kind === "education" ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Input
                  aria-label={t("profile.record.education.institution")}
                  value={typed(entry, "institution")}
                  onChange={(e) => set(index, "institution")(e.target.value)}
                  className="flex-1"
                />
                <DecimalInput
                  aria-label={t("profile.record.education.graduatedIn")}
                  value={typed(entry, "graduatedIn")}
                  onValueChange={set(index, "graduatedIn")}
                  className="w-[84px] shrink-0"
                />
                <RemoveIcon label={nameToRemove(entry, "institution", index)} onClick={remove(index)}/>
              </div>
              <div className="flex gap-2 pr-12">
                <Input
                  aria-label={t("profile.record.education.degree")}
                  value={typed(entry, "degree")}
                  onChange={(e) => set(index, "degree")(e.target.value)}
                  className="w-1/3"
                />
                <Input
                  aria-label={t("profile.record.education.field")}
                  value={typed(entry, "field")}
                  onChange={(e) => set(index, "field")(e.target.value)}
                  className="flex-1"
                />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Input
                aria-label={t("profile.record.certificate.name")}
                value={typed(entry, "name")}
                onChange={(e) => set(index, "name")(e.target.value)}
                className="flex-1"
              />
              <div className="w-[157px] shrink-0">
                <DatePicker
                  ariaLabel={t("profile.record.certificate.validUntil")}
                  value={typed(entry, "validUntil")}
                  onChange={(next) => set(index, "validUntil")(next || null)}
                />
              </div>
              <RemoveIcon label={nameToRemove(entry, "name", index)} onClick={remove(index)}/>
            </div>
          )}
        </React.Fragment>
      ))}
      <div>
        <AddLink
          label={t(kind === "education" ? "profile.record.education.add" : "profile.record.certificate.add")}
          onClick={() => onChange([...entries, {}])}
        />
      </div>
    </div>
  );
};
