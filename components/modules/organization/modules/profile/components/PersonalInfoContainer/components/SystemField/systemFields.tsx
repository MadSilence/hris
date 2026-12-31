"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { Input } from "@/components/desact/input";
import { DatePicker } from "@/components/ui/DatePicker";
import { PreferredNameField } from "@/components/ui/PreferredNameField";
import { PronounsField } from "@/components/ui/PronounsField";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import type { UpdateUserActionInput } from "@/components/modules/organization/modules/profile/actions/updateUserAction";
import type { FieldValue } from "@/components/modules/organization/modules/profile/components/ScheduledChanges";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";
import { type PickedUser, UserPickerField } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import type { DateFormatter } from "@/lib/date";
import { NONE_VALUE } from "@/models/select";
import { EMPLOYMENT_TYPES, formatEmploymentType } from "@/models/user/employmentType";
import type { ReferenceValueSource } from "@/models/user/fields";
import { GENDERS, formatGender } from "@/models/user/gender";
import { formatPronouns } from "@/models/user/pronouns";
import { formatTwoStep } from "@/models/user/twoStep";
import type { User } from "@/models/user/User";
import { LeaveBeforeStart, RecordTags, ReferenceSelect, RolesCell, StartDate, TeamsPicker } from "./fieldParts";

/** What the form holds of the built-in fields. A picker's nothing is `NONE_VALUE`, a text's and a date's is `""`. */
export type SystemDraft = {
  firstName: string;
  lastName: string;
  email: string;
  hireDate: string;
  probationEnd: string;
  probationStatus: string;
  contractEnd: string;
  dateOfBirth: string;
  preferredName: string;
  pronouns: string;
  gender: string;
  manager: PickedUser | null;
  jobId: string;
  officeId: string;
  legalEntityId: string;
  departmentId: string;
  teamIds: string[];
  employmentType: string;
};

type Patch = Partial<UpdateUserActionInput>;
export type SystemFieldProblem = "cannotClear" | "email";

type EditorProps<V> = { user: User; label: string; value: V; onChange: (value: V) => void; invalid?: boolean };

type Editing<V> = {
  /** The value the form opens with. */
  from: (user: User) => V;
  /** The same value in both; strict equality by default. */
  same?: (value: V, before: V) => boolean;
  send: (value: V) => Patch;
  /** The product stands on it, or its write has no way to empty it, whatever the company set. */
  neverEmptied?: boolean;
  problem?: (value: V) => SystemFieldProblem | null;
  Editor?: React.FC<EditorProps<V>>;
};

/** The writing half of a field, over the page's whole draft. */
export type EditedField = {
  key: keyof SystemDraft;
  start: (user: User) => Partial<SystemDraft>;
  changed: (draft: SystemDraft, before: SystemDraft) => boolean;
  write: (draft: SystemDraft) => Patch;
  neverEmptied: boolean;
  problem: (draft: SystemDraft) => SystemFieldProblem | null;
  Editor?: React.FC<Omit<EditorProps<never>, "value" | "onChange"> & { draft: SystemDraft; onEdit: (part: Partial<SystemDraft>) => void }>;
};

type Words = { t: ReturnType<typeof useTranslations<"common">>; date: DateFormatter };

export type SystemFieldRecord = {
  /** The row's name where the tab does not use the catalogue's. */
  heading?: "startDate" | "workEmail" | "job" | "level";
  /** What the person holds; nothing, or an empty text, is an empty field. */
  value: (user: User) => string | null | undefined;
  /** The value in words, where it is not read as it is stored. */
  words?: (value: string, words: Words) => string | null;
  /** How the tab draws it, where the words alone are not enough. */
  View?: React.FC<{ user: User }>;
  /** What a scheduled change is compared against. */
  held?: (user: User) => FieldValue[];
  edit?: EditedField;
};

const edited = <K extends keyof SystemDraft>(
  key: K,
  { from, same = (a, b) => a === b, send, neverEmptied = false, problem, Editor }: Editing<SystemDraft[K]>,
): EditedField => {
  const part = (value: SystemDraft[K]) => ({ [key]: value }) as Partial<SystemDraft>;
  return {
    key,
    start: (user) => part(from(user)),
    changed: (draft, before) => !same(draft[key], before[key]),
    write: (draft) => send(draft[key]),
    neverEmptied,
    problem: (draft) => problem?.(draft[key]) ?? null,
    Editor: Editor && (({ draft, onEdit, ...rest }) => <Editor {...rest} value={draft[key]} onChange={(value) => onEdit(part(value))} />),
  };
};

const sameTrimmed = (a: string, b: string) => a.trim() === b.trim();
const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((id) => b.includes(id));
/** For a value the server cannot empty: an emptied draft is the field's own error, never a change to send. */
const sameOrEmptied = (value: string, before: string) => value === before || value === NONE_VALUE;

const textInput = (type?: "email"): React.FC<EditorProps<string>> => {
  const TextInput: React.FC<EditorProps<string>> = ({ label, value, onChange, invalid }) => (
    <Input type={type} maxLength={type ? undefined : 255} aria-label={label} aria-invalid={invalid || undefined} value={value} onChange={(e) => onChange(e.target.value)} />
  );
  return TextInput;
};

const DateInput: React.FC<EditorProps<string>> = ({ label, value, onChange, invalid }) => (
  <DatePicker value={value} ariaLabel={label} invalid={invalid} onChange={onChange} />
);

const requiredText = (key: "firstName" | "lastName" | "email", more: Partial<Editing<string>> = {}): SystemFieldRecord => ({
  value: (user) => user[key],
  edit: edited(key, { from: (user) => user[key] ?? "", same: sameTrimmed, send: (value) => ({ [key]: value.trim() }), neverEmptied: true, Editor: textInput(), ...more }),
});

const dateField = (key: "hireDate" | "probationEnd" | "contractEnd" | "dateOfBirth", more: Partial<Editing<string>> = {}): SystemFieldRecord => ({
  value: (user) => user[key],
  words: (value, { date }) => date(value, { style: "medium" }),
  edit: edited(key, { from: (user) => user[key]?.slice(0, 10) ?? "", send: (value) => ({ [key]: value || null }), Editor: DateInput, ...more }),
});

const reference = (
  key: "jobId" | "officeId" | "legalEntityId" | "departmentId",
  source: ReferenceValueSource,
  heldBy: (user: User) => FieldValue | null | undefined,
  { required = false } = {},
): SystemFieldRecord => ({
  value: (user) => heldBy(user)?.name,
  held: (user) => listOf(heldBy(user)),
  edit: edited(key, {
    from: (user) => heldBy(user)?.id ?? NONE_VALUE,
    same: required ? sameOrEmptied : undefined,
    send: (value) => ({ [key]: value === NONE_VALUE ? null : value }),
    neverEmptied: required,
    Editor: ({ user, label, value, onChange }) => (
      <ReferenceSelect source={source} label={label} held={heldBy(user)} value={value} onChange={onChange} required={required} />
    ),
  }),
});

const listOf = (ref?: FieldValue | null): FieldValue[] => (ref ? [{ id: ref.id, name: ref.name }] : []);
const namesOf = (refs?: FieldValue[]) => refs?.map((one) => one.name).join(", ");

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** The probation status is no field of the catalogue: it is written, and granted, with the end date. */
export const PROBATION_STATUS = "probationStatus";

/**
 * Every built-in field the tab knows, whole: how it is read, when it is empty, and, with `edit`, how it is written.
 * `edit` says there is an editor, not that the caller may use it: that is `fieldAccess`, resolved by the server.
 */
export const SYSTEM_FIELDS: Record<string, SystemFieldRecord> = {
  "sys:first_name": requiredText("firstName"),
  "sys:last_name": requiredText("lastName"),
  "sys:email": {
    ...requiredText("email", {
      problem: (value) => (value !== "" && !EMAIL.test(value.trim()) ? "email" : null),
      Editor: textInput("email"),
    }),
    heading: "workEmail",
  },
  "sys:hire_date": {
    ...dateField("hireDate", {
      send: (hireDate) => ({ hireDate }),
      neverEmptied: true,
      Editor: (props) => (
        <>
          <DateInput {...props} />
          <LeaveBeforeStart user={props.user} startDate={props.value} />
        </>
      ),
    }),
    heading: "startDate",
    View: StartDate,
  },
  "sys:probation_end": dateField("probationEnd"),
  [PROBATION_STATUS]: {
    value: (user) => user.probationStatus,
    edit: edited("probationStatus", { from: (user) => user.probationStatus ?? "", send: (probationStatus) => ({ probationStatus }) }),
  },
  "sys:contract_end": dateField("contractEnd"),
  "sys:date_of_birth": dateField("dateOfBirth"),
  "sys:preferred_name": {
    value: (user) => user.preferredName,
    edit: edited("preferredName", {
      from: (user) => user.preferredName ?? "",
      same: sameTrimmed,
      send: (value) => ({ preferredName: value.trim() }),
      Editor: ({ label, value, onChange }) => <PreferredNameField ariaLabel={label} value={value} onChange={onChange} />,
    }),
  },
  "sys:pronouns": {
    value: (user) => user.pronouns,
    words: (value, { t }) => formatPronouns(t, value),
    edit: edited("pronouns", {
      from: (user) => user.pronouns ?? NONE_VALUE,
      same: sameTrimmed,
      send: (value) => ({ pronouns: value === NONE_VALUE ? "" : value.trim() }),
      Editor: ({ label, value, onChange }) => (
        <PronounsField ariaLabel={label} value={value === NONE_VALUE ? "" : value} onChange={(v) => onChange(v || NONE_VALUE)} />
      ),
    }),
  },
  "sys:gender": {
    value: (user) => user.gender,
    words: (value, { t }) => formatGender(t, value),
    edit: edited("gender", {
      from: (user) => user.gender ?? NONE_VALUE,
      send: (value) => ({ gender: value === NONE_VALUE ? "" : value }),
      Editor: function GenderSelect({ label, value, onChange, invalid }) {
        const t = useTranslations("common");
        return (
          <SearchableSelect
            aria-label={label}
            aria-invalid={invalid}
            options={GENDERS.map((g) => ({ value: g, label: formatGender(t, g) }))}
            value={value === NONE_VALUE ? null : value}
            onChange={(v) => onChange(v ?? NONE_VALUE)}
            placeholder={t("gender.notStated")}
          />
        );
      },
    }),
  },
  "sys:manager": {
    value: (user) => user.manager?.name,
    View: ({ user: { manager } }) =>
      manager ? <UserChip id={manager.id} name={manager.name} avatarUrl={manager.avatarUrl} className="-my-[5px] align-middle" /> : null,
    edit: edited("manager", {
      from: ({ manager }) => (manager ? { id: manager.id, firstName: manager.name, avatarUrl: manager.avatarUrl } : null),
      same: (a, b) => (a?.id ?? null) === (b?.id ?? null),
      send: (manager) => ({ managerId: manager?.id ?? null }),
      Editor: function ManagerPicker({ label, value, onChange, invalid }) {
        const t = useTranslations("organization");
        return <UserPickerField aria-label={label} aria-invalid={invalid} value={value} placeholder={t("profile.fields.pickPerson")} onChange={onChange} />;
      },
    }),
  },
  "sys:job": {
    ...reference("jobId", "jobs", (user) => (user.jobId ? { id: user.jobId, name: user.jobName ?? "" } : null)),
    heading: "job",
    value: (user) => user.jobName,
  },
  // No `edit`: the grade follows the position and changes with it, never on its own.
  "sys:level": { heading: "level", value: (user) => user.level?.name },
  "sys:office": reference("officeId", "offices", (user) => user.office),
  "sys:legal_entity": reference("legalEntityId", "legalEntities", (user) => user.legalEntity),
  "sys:department": reference("departmentId", "departments", (user) => user.department, { required: true }),
  "sys:team": {
    value: (user) => namesOf(user.teams),
    held: (user) => user.teams ?? [],
    View: ({ user }) => <RecordTags values={user.teams ?? []} />,
    edit: edited("teamIds", {
      from: (user) => (user.teams ?? []).map((team) => team.id),
      same: sameSet,
      send: (teamIds) => ({ teamIds }),
      Editor: TeamsPicker,
    }),
  },
  "sys:employment_type": {
    value: (user) => user.employmentType,
    words: (value, { t }) => formatEmploymentType(t, value),
    edit: edited("employmentType", {
      from: (user) => user.employmentType ?? NONE_VALUE,
      same: sameOrEmptied,
      send: (employmentType) => ({ employmentType }),
      neverEmptied: true,
      Editor: function EmploymentTypeSelect({ label, value, onChange }) {
        const t = useTranslations("organization");
        const tCommon = useTranslations("common");
        return (
          <SearchableSelect
            aria-label={label}
            options={EMPLOYMENT_TYPES.map((type) => ({ value: type.id, label: tCommon(type.labelKey) }))}
            value={value === NONE_VALUE ? null : value}
            onChange={(v) => v && onChange(v)}
            placeholder={t("profile.fields.selectPlaceholder")}
            clearable={false}
          />
        );
      },
    }),
  },
  // Its write is the roles' own window, opened from the value.
  "sys:role": { value: (user) => namesOf(user.roles), held: (user) => user.roles ?? [], View: RolesCell },
  // Switched on by the person in their own security settings.
  "sys:two_step": { value: (user) => user.twoStep, words: (value, { t }) => formatTwoStep(t, value) },
};
