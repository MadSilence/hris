"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { SampleBadge } from "@/components/modules/demo";
import { TruncatedText } from "@/components/ui/DataTable";
import { PersonName, personHref } from "@/components/ui/PersonName";
import { useShortDates } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { RefDTO, UsersSearchItemDTO } from "@/models/user/fields";
import { formatEmploymentType } from "@/models/user/employmentType";
import { formatPronouns } from "@/models/user/pronouns";
import { formatGender } from "@/models/user/gender";
import { AccountStatusBadge, UserStatusBadge } from "@/components/ui/StatusBadge";
import { AttributeValue, CellText as Text, PersonAvatar, PersonValue } from "@/components/modules/attributeField/reading";
import type { FieldMeta } from "@/components/modules/organization/components/PeopleTopbar";
import { displayName } from "@/models/user/personName";
import { orderSkillsForCell, type SkillsFilter } from "./skillsColumn";

/** The Name column — both names in one (there is no Last name column). */
export const NAME_COLUMN = "sys:first_name";

export const profileHref = personHref;

export const fullName = (row: Pick<UsersSearchItemDTO, "firstName" | "lastName" | "preferredName" | "email">): string =>
  displayName(row) || row.email || "";

const refNames = (values?: RefDTO[] | null): string | null =>
  values?.length ? values.map((v) => v.name).join(", ") : null;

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
