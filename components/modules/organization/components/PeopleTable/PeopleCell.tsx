"use client";

import { formatAttributeNumber } from "@/models/attribute/formatAttributeNumber";
import React from "react";
import { useTranslations } from "next-intl";
import { Checkbox } from "@/components/desact/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { SampleBadge } from "@/components/modules/demo";
import { TruncatedText } from "@/components/ui/DataTable";
import { PersonName, personHref } from "@/components/ui/PersonName";
import { useDateFormatter, useDisplayLanguage, useDisplayLocale, useShortDates } from "@/lib/date";
import type { FieldDTO } from "@/models/user/fields";
import { cn } from "@/lib/cn";
import { AttributeType } from "@/models/attribute/AttributeType";
import { catalogLabel } from "@/models/attribute/managedCatalogs";
import { optionValueLabel, parseCheckboxValue, parseDocumentValue } from "@/models/attribute/attributeValue";
import { objectValueSummary } from "@/models/attribute/objectValueSummary";
import type { PersonRefDTO, RefDTO, UsersSearchItemDTO } from "@/models/user/fields";
import { formatEmploymentType } from "@/models/user/employmentType";
import { formatPronouns } from "@/models/user/pronouns";
import { formatGender } from "@/models/user/gender";
import { AccountStatusBadge, UserStatusBadge } from "@/components/ui/StatusBadge";
import type { FieldMeta } from "@/components/modules/organization/components/PeopleTopbar";
import { displayName } from "@/models/user/personName";
import { orderSkillsForCell, type SkillsFilter } from "./skillsColumn";

/** The Name column — both names in one (there is no Last name column). */
export const NAME_COLUMN = "sys:first_name";

export const profileHref = personHref;

export const fullName = (row: Pick<UsersSearchItemDTO, "firstName" | "lastName" | "preferredName" | "email">): string =>
  displayName(row) || row.email || "";

const initialsOf = (name: string): string => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const raw = words.length >= 2 ? words[0][0] + words[1][0] : name.trim().slice(0, 2);
  return (raw || "—").toUpperCase();
};

/** A face: the photo, or the initials on the name's tag colour. 28 in Name, 20 in Manager. */
export const PersonAvatar: React.FC<{ name: string; avatarUrl?: string | null; size: "row" | "ref" }> = ({
  name,
  avatarUrl,
  size,
}) => (
  <Avatar className={size === "row" ? "size-7" : "size-5"}>
    {avatarUrl ? <AvatarImage src={avatarUrl} alt={name} /> : null}
    <AvatarFallback name={name}>{initialsOf(name)}</AvatarFallback>
  </Avatar>
);

/** "—" in tertiary: a cell with nothing in it, said rather than left blank (Manager). */
const Nobody: React.FC = () => <span className="text-tertiary">—</span>;

const Text: React.FC<{ value?: string | null; dim?: boolean }> = ({ value, dim }) =>
  value ? <TruncatedText text={value} className={cn("block", dim && "text-tertiary")} /> : null;

/** A person in a cell — the Manager column and a PERSON attribute: avatar and full name. */
const PersonValue: React.FC<{ value?: PersonRefDTO | null; raw?: unknown }> = ({ value, raw }) => {
  if (value) {
    return (
      <span className="flex min-w-0 items-center gap-2">
        <PersonAvatar name={value.name} avatarUrl={value.avatarUrl} size="ref" />
        <PersonName id={value.id} className="min-w-0">
          <TruncatedText text={value.name} />
        </PersonName>
      </span>
    );
  }
  // A value the backend could not resolve — a deleted user, free text typed before the attribute validated its input.
  const fallback = raw == null ? null : valueToString(raw);
  return fallback ? <Text value={fallback} dim /> : <Nobody />;
};

/** The resolved shape the backend sends for a PERSON attribute, or null if it is still raw. */
function asPersonRef(value: unknown): PersonRefDTO | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const candidate = value as { id?: unknown; name?: unknown; avatarUrl?: unknown };
  if (typeof candidate.id !== "string" || typeof candidate.name !== "string") return null;
  return {
    id: candidate.id,
    name: candidate.name,
    avatarUrl: typeof candidate.avatarUrl === "string" ? candidate.avatarUrl : null,
  };
}

const refNames = (values?: RefDTO[] | null): string | null =>
  values?.length ? values.map((v) => v.name).join(", ") : null;

function valueToString(v: unknown): string | null {
  if (v == null) return null;
  if (Array.isArray(v)) return v.map(String).join(", ");
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

/** The Name cell: avatar and name, cut with … and whole in a tooltip; the demo's Sample chip. */
export const NameCell: React.FC<{ row: UsersSearchItemDTO }> = ({ row }) => {
  const name = fullName(row);
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <PersonAvatar name={name} avatarUrl={row.avatarUrl} size="row" />
      <PersonName id={row.id} className="min-w-0 text-body font-medium text-primary group-hover/row:text-accent-text">
        <TruncatedText text={name} className="block" />
      </PersonName>
      {row.isSample ? <SampleBadge className="flex-none" /> : null}
    </span>
  );
};

/** The table's Skills filter, when one is on: its column draws the asked-for skills first. */
export const PeopleSkillsFilterContext = React.createContext<SkillsFilter | null>(null);

/**
 * A person's skills on one line: the ones the filter asks for first, tinted, then the rest; what does not fit is cut,
 * never counted as "+N".
 */
const SkillsCell: React.FC<{ value: unknown; matching: string[] }> = ({ value, matching }) => {
  const chips = orderSkillsForCell(value, matching);
  if (!chips.length) return null;
  return (
    <span className="flex min-w-0 items-center gap-1 overflow-hidden" title={chips.map((c) => c.label).join(", ")}>
      {chips.map((chip, i) => (
        <span
          key={chip.id ?? i}
          className={cn(
            "inline-flex h-6 shrink-0 items-center rounded-pill px-[9px] text-hint font-medium whitespace-nowrap",
            chip.matching ? "bg-accent-muted text-accent-text" : "border border-field text-primary",
          )}
        >
          {chip.label}
        </span>
      ))}
    </span>
  );
};

/** One cell of a row, by its column. */
export const PeopleCell: React.FC<{ row: UsersSearchItemDTO; colId: string; meta?: FieldMeta }> = ({ row, colId, meta }) => {
  const tCommon = useTranslations("common");
  const skillsFilter = React.useContext(PeopleSkillsFilterContext);
  const dates = useShortDates();
  const date = (iso?: string | null) => (iso ? <Text value={dates.date(iso)} dim /> : null);

  if (colId === NAME_COLUMN) return <NameCell row={row} />;

  if (colId.startsWith("sys:")) {
    switch (colId.slice(4)) {
      case "email":
        return <Text value={row.email} />;
      case "status":
        // Two axes, side by side: employment for everyone (Active too), then the account only when it has
        // something to say — Invited, Blocked, Draft.
        return (
          <span className="flex items-center gap-1.5">
            <UserStatusBadge status={row.status} />
            <AccountStatusBadge accountStatus={row.accountStatus} />
          </span>
        );
      case "created_at":
        return date(row.createdAt);
      case "updated_at":
        return date(row.updatedAt);
      case "last_name":
        return <Text value={row.lastName} />;
      case "hire_date":
        return date(row.hireDate);
      case "employment_type":
        return <Text value={formatEmploymentType(tCommon, row.employmentType)} />;
      case "probation_end":
        return date(row.probationEnd);
      case "contract_end":
        return date(row.contractEnd);
      case "termination_date":
        return date(row.terminationDate);
      case "date_of_birth":
        return date(row.dateOfBirth);
      case "preferred_name":
        return <Text value={row.preferredName} />;
      case "pronouns":
        return <Text value={row.pronouns ? formatPronouns(tCommon, row.pronouns) : null} />;
      case "gender":
        return <Text value={row.gender ? formatGender(tCommon, row.gender) : null} />;
      case "job":
        return <Text value={row.jobName} />;
      // Derived from the position the person holds — there is no grade on a person.
      case "level":
      case "job_level":
        return <Text value={row.level?.name} />;
      case "department":
        return <Text value={row.department?.name} />;
      case "office":
        return <Text value={row.office?.name} />;
      case "legal_entity":
        return <Text value={row.legalEntity?.name} />;
      case "team":
        return <Text value={refNames(row.teams)} />;
      case "role":
        return <Text value={refNames(row.roles)} />;
      case "calendar":
        return <Text value={refNames(row.calendars)} />;
      case "policy":
        return <Text value={refNames(row.policies)} />;
      case "manager":
        return <PersonValue value={row.manager} />;
      default:
        return null;
    }
  }

  if (skillsFilter && colId === skillsFilter.fieldId) return <SkillsCell value={row.custom?.[colId]} matching={skillsFilter.skillIds} />;

  if (!meta) return null;
  return <AttributeValue value={row.custom?.[colId]} type={meta.type} label={meta.label ?? colId} format={meta} />;
};

/**
 * A custom field's value as words, by its type — a table cell, or anywhere a person's field is shown read-only (a
 * fill-fields task's window). A value the reader may not see is not sent, so it draws as empty.
 */
export const AttributeValue: React.FC<{
  value: unknown;
  type: string;
  label: string;
  format?: Pick<FieldDTO, "decScale" | "unit" | "dateHideYear" | "objectFields">;
}> = ({ value: val, type, label, format }) => {
  const tCommon = useTranslations("common");
  const dates = useShortDates();
  const formatDate = useDateFormatter();
  const locale = useDisplayLocale();
  const displayLanguage = useDisplayLanguage();
  const date = (iso?: string | null) => (iso ? <Text value={dates.date(iso)} dim /> : null);

  switch (type) {
    case "PERSON":
      return <PersonValue value={asPersonRef(val)} raw={val} />;
    case "DOCUMENT":
      return <Text value={parseDocumentValue(val)?.name} />;
    case "TEXT":
    case "EMAIL":
    case "URL":
      return <Text value={valueToString(val)} />;
    // Stored as the English name; read in the reader's language when it is one.
    case "COUNTRY":
    case "LANGUAGE":
      return <Text value={catalogLabel(type as AttributeType, valueToString(val) ?? "", displayLanguage)} />;
    case "SELECT":
      return <Text value={optionValueLabel(val)} />;
    case "CHECKBOX":
      // Nobody has answered yet, which is not a No.
      if (val == null || val === "") return null;
      return <Checkbox checked={parseCheckboxValue(val)} disabled aria-label={label} />;
    case "NUMBER": {
      const n = typeof val === "number" ? val : Number(val);
      return val == null || Number.isNaN(n) ? null : (
        <Text value={[formatAttributeNumber(n, format?.decScale, locale), format?.unit].filter(Boolean).join(" ")} />
      );
    }
    case "DATE":
      if (typeof val === "string" && format?.dateHideYear) return <Text value={formatDate(val, { hideYear: true, style: "medium" })} dim />;
      return date(typeof val === "string" ? val : null);
    case "MULTI_SELECT": {
      const arr = Array.isArray(val) ? val.map((v) => optionValueLabel(v)).filter((s): s is string => s != null) : [];
      return arr.length ? <Text value={arr.join(", ")} /> : null;
    }
    // Stored as a list of records.
    case "MONEY":
    case "ADDRESS":
    case "OBJECT":
      return <Text value={objectValueSummary(tCommon, type, val, format?.objectFields, locale, formatDate)} />;
    default:
      return <Text value={valueToString(val)} />;
  }
};
