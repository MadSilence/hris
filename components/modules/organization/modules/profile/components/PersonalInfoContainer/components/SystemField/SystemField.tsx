"use client";

import * as React from "react";
import { useState } from "react";
import { useSWRConfig } from "swr";
import { useTranslations } from "next-intl";

import type { User } from "@/models/user/User";
import type { FieldDTO, ReferenceValueSource } from "@/models/user/fields";
import { useReferenceOptions } from "@/components/hooks/useReferenceOptions";
import { EMPLOYMENT_TYPES, formatEmploymentType } from "@/models/user/employmentType";
import { Combobox } from "@/components/ui/Combobox";
import { Button } from "@/components/desact/button";
import { Input } from "@/components/desact/input";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";
import { PersonRolesDialog } from "@/components/modules/settings/modules/roles/page/PersonRolesDialog";
import { UserPickerField } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { DatePicker } from "@/components/ui/DatePicker";
import { type DateFormatter, formatDisplayRange, useDateFormatter } from "@/lib/date";
import { NONE_LABEL_KEY, NONE_VALUE } from "@/models/select";
import type { ScheduledChange } from "@/models/user/ScheduledChange";
import { useLeaveBefore } from "@/components/modules/organization/modules/profile/hooks/useUserEmployments";
import {
  PendingValue,
  pendingSteps,
  type FieldValue,
} from "@/components/modules/organization/modules/profile/components/ScheduledChanges";
import type { SystemDraft } from "./systemDraft";
import { ProvenanceMarker } from "@/components/audience/assignment/provenance/ProvenanceMarker";
import type { AssignmentProvenance } from "@/models/automations";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { UserStatusBadge } from "@/components/ui/StatusBadge";
import { formatTwoStep } from "@/models/user/twoStep";
import { durationOf } from "@/components/modules/organization/modules/profile/lib/tenure";
import { formatPronouns } from "@/models/user/pronouns";
import { PreferredNameField } from "@/components/ui/PreferredNameField";
import { PronounsField } from "@/components/ui/PronounsField";
import { GENDERS, formatGender } from "@/models/user/gender";

/**
 * System fields the tab does not list: record timestamps are table columns, not facts about a person, and the holiday
 * calendar and the time off policies are read and granted in Time off.
 */
export const PROFILE_HIDDEN_SYSTEM_FIELDS = new Set([
  "sys:created_at",
  "sys:updated_at",
  "sys:calendar",
  "sys:policy",
  // The Account section shows the account's own status; a second "Status" beside it reads as the same fact twice.
  "sys:status",
  // The last day is the Employment card's end block, edited there.
  "sys:termination_date",
]);

/** The shared sentinel: Radix `Select` cannot hold an empty string. */
const NONE = NONE_VALUE;

/** The date as a person reads it — "25 Jun 2018", never "25.06.2018". One formatter, no locale here: `lib/date.ts`. */
const formatDate = (iso: string | null | undefined, formatDisplayDate: DateFormatter) =>
  (iso ? formatDisplayDate(iso, { style: "medium" }) : null);

/** Does the person hold nothing in this field? An empty field reads "Add" to an editor and only its name to a reader. */
export const isSystemFieldEmpty = (user: User, fieldId: string): boolean => {
  switch (fieldId) {
    case "sys:first_name": return !user.firstName;
    case "sys:last_name": return !user.lastName;
    case "sys:email": return !user.email;
    case "sys:hire_date": return !user.hireDate;
    case "sys:employment_type": return !user.employmentType;
    case "sys:probation_end": return !user.probationEnd;
    case "sys:contract_end": return !user.contractEnd;
    case "sys:termination_date": return !user.terminationDate;
    case "sys:date_of_birth": return !user.dateOfBirth;
    case "sys:preferred_name": return !user.preferredName;
    case "sys:pronouns": return !user.pronouns;
    case "sys:gender": return !user.gender;
    case "sys:job": return !user.jobName;
    case "sys:level": return !user.level?.name;
    case "sys:department": return !user.department?.name;
    case "sys:office": return !user.office?.name;
    case "sys:legal_entity": return !user.legalEntity?.name;
    case "sys:team": return !user.teams?.length;
    case "sys:role": return !user.roles?.length;
    case "sys:manager": return !user.manager;
    case "sys:status": return !user.status;
    case "sys:two_step": return !user.twoStep;
    default: return true;
  }
};

/** Time off filed for days before the start date being typed. */
const LeaveBeforeStart: React.FC<{ user: User; startDate: string | null | undefined }> = ({ user, startDate }) => {
  const t = useTranslations("organization");
  const format = useDateFormatter();
  const { data } = useLeaveBefore(user.id, user.hireDate, startDate);
  if (!data?.length) return null;
  return (
    <p role="status" className="mt-1.5 text-hint text-status-pending-text">
      {t("profile.employment.leaveBeforeStart", { dates: data.map((one) => formatDisplayRange(one.startDate, one.endDate, { style: "medium" }, format)).join(", ") })}
    </p>
  );
};

/** The editor of one built-in field over the page's draft; null for a field this form cannot write. */
export const SystemFieldEditor: React.FC<{
  user: User;
  field: FieldDTO;
  draft: SystemDraft;
  onDraftChange: (update: (draft: SystemDraft) => SystemDraft) => void;
  invalid?: boolean;
}> = ({ user, field, draft: d, onDraftChange, invalid }) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const set = (patch: Partial<SystemDraft>) => onDraftChange((draft) => ({ ...draft, ...patch }));
  const label = field.label;

  switch (field.id) {
    case "sys:first_name":
      return (
        <Input
          aria-label={label}
          aria-invalid={invalid || undefined}
          value={d.firstName}
          // Read the value now: React nulls `currentTarget` once the handler returns, and the
          // functional setState body executes after that.
          onChange={(e) => set({ firstName: e.target.value })}
        />
      );
    case "sys:last_name":
      return (
        <Input
          aria-label={label}
          aria-invalid={invalid || undefined}
          value={d.lastName}
          onChange={(e) => set({ lastName: e.target.value })}
        />
      );
    case "sys:email":
      return (
        <Input
          type="email"
          aria-label={label}
          aria-invalid={invalid || undefined}
          value={d.email}
          onChange={(e) => set({ email: e.target.value })}
        />
      );
    case "sys:hire_date":
      return (
        <>
          <DatePicker value={d.hireDate} ariaLabel={label} invalid={invalid} onChange={(value) => set({ hireDate: value })} />
          <LeaveBeforeStart user={user} startDate={d.hireDate} />
        </>
      );
    case "sys:probation_end":
      return <DatePicker value={d.probationEnd} ariaLabel={label} invalid={invalid} onChange={(value) => set({ probationEnd: value })} />;
    case "sys:contract_end":
      return <DatePicker value={d.contractEnd} ariaLabel={label} invalid={invalid} onChange={(value) => set({ contractEnd: value })} />;
    case "sys:date_of_birth":
      return <DatePicker value={d.dateOfBirth} ariaLabel={label} invalid={invalid} onChange={(value) => set({ dateOfBirth: value })} />;
    case "sys:gender":
      return (
        <SearchableSelect
          aria-label={label}
          aria-invalid={invalid}
          options={GENDERS.map((g) => ({ value: g, label: formatGender(tCommon, g) }))}
          value={d.gender === NONE ? null : d.gender}
          onChange={(v) => set({ gender: v ?? NONE })}
          placeholder={tCommon("gender.notStated")}
        />
      );
    case "sys:preferred_name":
      return (
        <PreferredNameField ariaLabel={label} value={d.preferredName} onChange={(preferredName) => set({ preferredName })} />
      );
    case "sys:pronouns":
      return (
        <PronounsField
          ariaLabel={label}
          value={d.pronouns === NONE ? "" : d.pronouns}
          onChange={(v) => set({ pronouns: v === "" ? NONE : v })}
        />
      );
    case "sys:manager":
      return (
        <UserPickerField
          aria-label={label}
          aria-invalid={invalid}
          value={d.manager}
          placeholder={t("profile.fields.pickPerson")}
          onChange={(manager) => set({ manager })}
        />
      );
    case "sys:job":
      return (
        <ReferenceSelect
          source="jobs"
          label={label}
          held={user.jobId ? { id: user.jobId, name: user.jobName ?? "" } : null}
          value={d.jobId}
          onChange={(jobId) => set({ jobId })}
        />
      );
    case "sys:office":
      return (
        <ReferenceSelect
          source="offices"
          label={label}
          held={user.office}
          value={d.officeId}
          onChange={(officeId) => set({ officeId })}
        />
      );
    case "sys:legal_entity":
      return (
        <ReferenceSelect
          source="legalEntities"
          label={label}
          held={user.legalEntity}
          value={d.legalEntityId}
          onChange={(legalEntityId) => set({ legalEntityId })}
        />
      );
    case "sys:department":
      return (
        <ReferenceSelect
          source="departments"
          label={label}
          held={user.department}
          value={d.departmentId}
          onChange={(departmentId) => set({ departmentId })}
          required
        />
      );
    case "sys:team":
      return <TeamsPicker user={user} label={label} value={d.teamIds} invalid={invalid} onChange={(teamIds) => set({ teamIds })}/>;
    case "sys:employment_type":
      return (
        <SearchableSelect
          aria-label={label}
          options={EMPLOYMENT_TYPES.map((type) => ({ value: type.id, label: tCommon(type.labelKey) }))}
          value={d.employmentType === NONE ? null : d.employmentType}
          onChange={(v) => v && set({ employmentType: v })}
          placeholder={t("profile.fields.selectPlaceholder")}
          clearable={false}
        />
      );
    default:
      return null;
  }
};

/** Every team the person is in, as removable chips; a team since archived stays theirs and stays listed. */
const TeamsPicker: React.FC<{
  user: User;
  label: string;
  value: string[];
  invalid?: boolean;
  onChange: (teamIds: string[]) => void;
}> = ({ user, label, value, invalid, onChange }) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const { options, isLoading } = useReferenceOptions("teams");
  const offered = options.map((option) => ({ value: option.id, label: option.label }));
  for (const team of user.teams ?? []) {
    if (!offered.some((o) => o.value === team.id)) offered.push({ value: team.id, label: team.name });
  }
  return (
    <Combobox
      multiple
      chips
      aria-label={label}
      options={offered}
      value={value}
      onChange={onChange}
      invalid={invalid}
      placeholder={isLoading ? tCommon("states.loading") : t("profile.fields.pickAny")}
    />
  );
};

/**
 * A built-in field's value as the tab reads it, with what is scheduled to replace it and whose decision it is. The
 * caller draws an empty field itself — "Add" or the pale name — so this is only asked about a field that holds something.
 */
export const SystemFieldValue: React.FC<{
  user: User;
  field: FieldDTO;
  scheduledChanges?: ScheduledChange[];
  /** Whose decision each assigned value is — by hand or by which live rule. Undefined while it loads. */
  provenance?: AssignmentProvenance[];
}> = ({ user, field, scheduledChanges, provenance }) => {
  const tCommon = useTranslations("common");
  const { mutate } = useSWRConfig();
  return (
    <>
      <PendingValue steps={pendingSteps(tCommon, scheduledChanges, field.id, currentValuesOf(user, field.id))}>
        <SystemFieldText user={user} field={field} />
      </PendingValue>
      <ProvenanceMarker
        userId={user.id}
        fieldId={field.id}
        provenance={provenance}
        canEdit={user.fieldAccess?.[field.id] === "EDIT"}
        onReturned={() => void mutate(`/api/users/${user.id}`)}
      />
    </>
  );
};

/** Picker for a single-valued reference, backed by the shared catalogue hook. */
const ReferenceSelect: React.FC<{
  source: ReferenceValueSource;
  label: string;
  /** What the person holds now. An archived one is no longer offered, yet they keep it, so it stays pickable. */
  held?: { id: string; name: string } | null;
  value: string;
  onChange: (value: string) => void;
  /** Cannot be emptied: no "none" to pick. */
  required?: boolean;
}> = ({ source, label, held, value, onChange, required = false }) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const { options, isLoading } = useReferenceOptions(source);
  const offered = options.map((option) => ({ value: option.id, label: option.label }));
  if (held && !offered.some((o) => o.value === held.id)) offered.push({ value: held.id, label: held.name });

  return (
    <SearchableSelect
      aria-label={label}
      options={required ? offered : [{ value: NONE, label: tCommon(NONE_LABEL_KEY) }, ...offered]}
      value={value === NONE ? null : value || null}
      onChange={(v) => onChange(v ?? NONE)}
      placeholder={isLoading ? tCommon("states.loading") : t("profile.fields.selectPlaceholder")}
      disabled={isLoading}
      clearable={false}
    />
  );
};

/**
 * Several values of one field — teams, roles — as the outlined tags of a record. Taller than a line of text, so they
 * reach past it on both sides and the row keeps the height of every other.
 */
export const RecordTags: React.FC<{ values: { id: string; name: string; note?: string }[] }> = ({ values }) => (
  <span className="-my-0.5 flex flex-wrap gap-1.5">
    {values.map((v) => (
      <span
        key={v.id}
        className="inline-flex min-h-[26px] items-center rounded-pill border border-field bg-card px-2.5 text-label text-primary [overflow-wrap:anywhere]"
      >
        {v.name}
        {v.note && <span className="ml-1.5 text-tertiary">{v.note}</span>}
      </span>
    ))}
  </span>
);

/**
 * Roles are the one system field with a write path that is not a plain input: the window the roles settings open for a
 * person opens here too. Offered with PROFILE MANAGE on this person — Java enforces it regardless.
 */
const RolesCell: React.FC<{ user: User }> = ({ user }) => {
  const tCommon = useTranslations("common");
  const { mutate } = useSWRConfig();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <span className="flex flex-wrap items-center gap-2">
      <RecordTags values={(user.roles ?? []).map((role) => ({ ...role, note: role.archived ? tCommon("status.archived") : undefined }))}/>

      {(user.capabilities?.["PEOPLE.PROFILE"] ?? []).includes("MANAGE") && (
        <Button type="button" variant="ghost" size="sm" onClick={() => setIsOpen(true)}>
          {tCommon("actions.manage")}
        </Button>
      )}

      {/* Mounted while open, so the roles are read then: somebody viewing a profile may not list them. */}
      {isOpen && (
        <PersonRolesDialog
          person={{ ...user, roles: user.roles ?? [] }}
          onClose={() => setIsOpen(false)}
          onSaved={() => void mutate(`/api/users/${user.id}`)}
        />
      )}
    </span>
  );
};

/** The start date with how long ago it was: "12 Jun 2023 (3y 5m)". */
const StartDate: React.FC<{ user: User }> = ({ user }) => {
  const t = useTranslations("organization");
  const formatDisplayDate = useDateFormatter();
  const span = durationOf(t, user.hireDate, undefined, user.terminationDate);
  return (
    <>
      {formatDate(user.hireDate, formatDisplayDate)}
      {span && <span className="ml-1.5 font-normal text-secondary" suppressHydrationWarning>({span})</span>}
    </>
  );
};

/**
 * Reads a system field's value off the user object. The one place that knows the mapping. `plain` is the value alone,
 * for the line that says what a changed field was.
 */
export const SystemFieldText: React.FC<{ user: User; field: FieldDTO; plain?: boolean }> = ({ user, field, plain = false }) => {
  const tCommon = useTranslations("common");
  const formatDisplayDate = useDateFormatter();
  switch (field.id) {
    case "sys:first_name":
      return <>{user.firstName}</>;
    case "sys:last_name":
      return <>{user.lastName}</>;
    case "sys:email":
      return <>{user.email}</>;
    case "sys:hire_date":
      return plain ? <>{formatDate(user.hireDate, formatDisplayDate)}</> : <StartDate user={user}/>;
    case "sys:employment_type":
      return <>{formatEmploymentType(tCommon, user.employmentType)}</>;
    case "sys:probation_end":
      return <>{formatDate(user.probationEnd, formatDisplayDate)}</>;
    case "sys:contract_end":
      return <>{formatDate(user.contractEnd, formatDisplayDate)}</>;
    case "sys:termination_date":
      return <>{formatDate(user.terminationDate, formatDisplayDate)}</>;
    // The whole date, year included, to whoever may see the field.
    case "sys:date_of_birth":
      return <>{formatDate(user.dateOfBirth, formatDisplayDate)}</>;
    // Shown as a field of its own; where it replaces the first name elsewhere.
    case "sys:preferred_name":
      return <>{user.preferredName}</>;
    case "sys:pronouns":
      return <>{user.pronouns ? formatPronouns(tCommon, user.pronouns) : null}</>;
    case "sys:gender":
      return <>{user.gender ? formatGender(tCommon, user.gender) : null}</>;
    case "sys:job":
      return <>{user.jobName}</>;
    // Not in FIELDS_WITH_AN_EDITOR on purpose: the grade follows the position, so it changes by
    // changing the job, never on its own.
    case "sys:level":
      return <>{user.level?.name}</>;
    case "sys:department":
      return <>{user.department?.name}</>;
    case "sys:office":
      return <>{user.office?.name}</>;
    case "sys:legal_entity":
      return <>{user.legalEntity?.name}</>;
    case "sys:team":
      return plain ? <>{(user.teams ?? []).map((team) => team.name).join(", ")}</> : <RecordTags values={user.teams ?? []}/>;
    case "sys:role":
      return plain ? <>{(user.roles ?? []).map((role) => role.name).join(", ")}</> : <RolesCell user={user}/>;
    case "sys:status":
      return <span className="-my-px flex"><UserStatusBadge status={user.status}/></span>;
    // Computed and read-only: switched on from Profile → Security, reset from the kebab — never typed here. Plain words
    // on this record, where the account's status is the one chip.
    case "sys:two_step":
      return <>{user.twoStep ? formatTwoStep(tCommon, user.twoStep) : null}</>;
    case "sys:manager":
      return user.manager
        ? plain ? <>{user.manager.name}</> : <UserChip id={user.manager.id} name={user.manager.name} avatarUrl={user.manager.avatarUrl} className="-my-[5px] align-middle"/>
        : null;
    default:
      return null;
  }
};

/** What a reference field holds now, in the shape a scheduled change is compared against. */
const currentValuesOf = (user: User, fieldId: string): FieldValue[] => {
  const one = (ref?: { id: string; name: string } | null) => (ref ? [{ id: ref.id, name: ref.name }] : []);
  switch (fieldId) {
    case "sys:office":
      return one(user.office);
    case "sys:department":
      return one(user.department);
    case "sys:legal_entity":
      return one(user.legalEntity);
    case "sys:job":
      return user.jobId ? [{ id: user.jobId, name: user.jobName ?? "" }] : [];
    case "sys:team":
      return (user.teams ?? []).map((t) => ({ id: t.id, name: t.name }));
    case "sys:role":
      return (user.roles ?? []).map((r) => ({ id: r.id, name: r.name }));
    case "sys:calendar":
      return (user.calendars ?? []).map((c) => ({ id: c.id, name: c.name }));
    default:
      return [];
  }
};
