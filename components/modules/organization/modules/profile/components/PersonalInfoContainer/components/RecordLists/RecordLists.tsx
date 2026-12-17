"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Add01Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Textarea } from "@/components/desact/textarea";
import { DatePicker } from "@/components/ui/DatePicker";
import { DecimalInput } from "@/components/ui/DecimalInput";
import { useDateFormatter } from "@/lib/date";
import type { ObjectRecord } from "@/models/attribute/objectFields";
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

const CONTACT_PARTS = ["phone", "email", "comment"] as const;

/**
 * Each contact: the name with the relationship under it on the left, then Phone · Email · Comment. An editor sees "Add"
 * on a part left empty, which opens Edit.
 */
export const EmergencyContactsView: React.FC<{ value: unknown; onAdd?: () => void }> = ({ value, onAdd }) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const contacts = recordsOf(value);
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
            <dl className="grid grid-cols-[90px_minmax(0,1fr)] gap-x-3 gap-y-3">
              {CONTACT_PARTS.map((part) => {
                const shown = text(contact, part);
                if (!shown && !onAdd) return null;
                return (
                  <React.Fragment key={part}>
                    <dt className="text-secondary">{t(`profile.record.contact.${part}`)}</dt>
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

export const EmergencyContactsEditor: React.FC<{ value: unknown; onChange: (records: ObjectRecord[]) => void }> = ({
  value,
  onChange,
}) => {
  const t = useTranslations("organization");
  const contacts = recordsOf(value);
  const set = (index: number, key: string) => (next: string) => onChange(withPart(contacts, index, key, next));
  return (
    <>
      {contacts.map((contact, index) => (
        <React.Fragment key={index}>
          {index > 0 && <SectionGroupLine/>}
          {(["name", "relationship", "phone", "email"] as const).map((part) => (
            <RecordRow key={part} label={t(`profile.record.contact.${part}`)} state="edit">
              <Input
                type={part === "email" ? "email" : part === "phone" ? "tel" : "text"}
                aria-label={t(`profile.record.contact.${part}`)}
                value={text(contact, part)}
                onChange={(e) => set(index, part)(e.target.value)}
              />
            </RecordRow>
          ))}
          <RecordRow label={t("profile.record.contact.comment")} state="edit">
            <Textarea
              aria-label={t("profile.record.contact.comment")}
              value={text(contact, "comment")}
              onChange={(e) => set(index, "comment")(e.currentTarget.value)}
              className="min-h-[76px]"
            />
          </RecordRow>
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
                  value={text(entry, "institution")}
                  onChange={(e) => set(index, "institution")(e.target.value)}
                  className="flex-1"
                />
                <DecimalInput
                  aria-label={t("profile.record.education.graduatedIn")}
                  value={text(entry, "graduatedIn")}
                  onValueChange={set(index, "graduatedIn")}
                  className="w-[84px] shrink-0"
                />
                <RemoveIcon label={tCommon("actions.remove")} onClick={remove(index)}/>
              </div>
              <div className="flex gap-2 pr-12">
                <Input
                  aria-label={t("profile.record.education.degree")}
                  value={text(entry, "degree")}
                  onChange={(e) => set(index, "degree")(e.target.value)}
                  className="w-1/3"
                />
                <Input
                  aria-label={t("profile.record.education.field")}
                  value={text(entry, "field")}
                  onChange={(e) => set(index, "field")(e.target.value)}
                  className="flex-1"
                />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Input
                aria-label={t("profile.record.certificate.name")}
                value={text(entry, "name")}
                onChange={(e) => set(index, "name")(e.target.value)}
                className="flex-1"
              />
              <div className="w-[157px] shrink-0">
                <DatePicker
                  ariaLabel={t("profile.record.certificate.validUntil")}
                  value={text(entry, "validUntil")}
                  onChange={(next) => set(index, "validUntil")(next || null)}
                />
              </div>
              <RemoveIcon label={tCommon("actions.remove")} onClick={remove(index)}/>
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
