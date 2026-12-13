"use client";

import * as React from "react";
import { useState } from "react";
import { useSWRConfig } from "swr";
import { useTranslations } from "next-intl";

import type { User } from "@/models/user/User";
import { isReferenceField, type FieldDTO, type ReferenceValueSource } from "@/models/user/fields";
import { useReferenceOptions } from "@/components/hooks/useReferenceOptions";
import { formatEmploymentType } from "@/models/user/employmentType";
import { Badge } from "@/components/desact/badge";
import { Button } from "@/components/desact/button";
import { Input } from "@/components/desact/input";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { useRoles } from "@/components/modules/settings/modules/roles/hooks/useRoles";
import {
  useAssignUserRolesAction,
} from "@/components/modules/settings/modules/roles/hooks/Role/useAssignUserRolesAction/useAssignUserRolesAction";
import {
  AssignRolesModal,
} from "@/components/modules/settings/modules/roles/components/RolesPageContainer/modules/UsersRolesTable/modals/AssignRolesModal";
import { UserPickerField } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { DatePicker } from "@/components/ui/DatePicker";
import { type DateFormatter, useDateFormatter } from "@/lib/date";
import { NONE_LABEL_KEY, NONE_VALUE } from "@/models/select";
import {
  ProfileSectionCard,
} from "@/components/modules/organization/modules/profile/components/PersonalInfoContainer/components/ProfileSectionCard";
import type { ScheduledChange } from "@/models/user/ScheduledChange";
import {
  PendingValue,
  pendingSteps,
  type FieldValue,
} from "@/components/modules/organization/modules/profile/components/ScheduledChanges";
import { canEditSystemField, type SystemDraft } from "./systemDraft";
import { ProvenanceMarker } from "@/components/audience/assignment/provenance/ProvenanceMarker";
import type { AssignmentProvenance } from "@/models/automations";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { TwoStepBadge } from "@/components/ui/StatusBadge";
import { formatPronouns } from "@/models/user/pronouns";
import { PronounsField } from "@/components/ui/PronounsField";
import { GENDERS, formatGender } from "@/models/user/gender";

/**
 * System fields that already live somewhere better on this page: the header shows the name badge
 * and the status, and record timestamps are table columns, not facts about a person.
 */
export const PROFILE_HIDDEN_SYSTEM_FIELDS = new Set([
  "sys:status",
  "sys:created_at",
  "sys:updated_at",
]);

/** The shared sentinel: Radix `Select` cannot hold an empty string. */
const NONE = NONE_VALUE;

/** The date as a person reads it — "25 Jun 2018", never "25.06.2018". One formatter, no locale here: `lib/date.ts`. */
const formatDate = (iso: string | null | undefined, formatDisplayDate: DateFormatter) =>
  (iso ? formatDisplayDate(iso, { style: "medium" }) : null);

type Props = {
  user: User;
  fields: FieldDTO[];
  /** The block's name, shown in the card header the pencil sits in. */
  title: string;
  /** Whether this block is open for editing. */
  isEdit: boolean;
  /**
   * The page's draft of the built-in fields — owned by the container, because one Save writes every block at once.
   * Null while no system block is open.
   */
  draft: SystemDraft | null;
  onDraftChange: (update: (draft: SystemDraft) => SystemDraft) => void;
  /** The pencil, or Cancel, for this block — the container decides, because it owns the draft. */
  actions?: React.ReactNode;
  /**
   * The person's scheduled changes the reader may act on. A field one of them will change reads
   * `current → new from <date>`, the second half muted. Empty for a reader who may only view.
   */
  scheduledChanges?: ScheduledChange[];
  /**
   * Whose decision each assigned value is — by hand or by which live rule.
   * Undefined while it loads; nothing is drawn then.
   */
  provenance?: AssignmentProvenance[];
};

/**
 * One section of built-in fields, rendered from the server catalogue — adding a field to `FieldRegistry` makes it
 * appear here without touching this file. Editability is per field, from `user.fieldAccess`, the same map custom
 * attributes read. The block does not save itself: it renders its editors over the page's draft, and the sticky save
 * bar sends every block's changes in one `PATCH`.
 */
export const SystemFieldGroup: React.FC<Props> = ({
  user,
  fields,
  title,
  isEdit,
  draft,
  onDraftChange,
  actions,
  scheduledChanges,
  provenance,
}) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const { mutate } = useSWRConfig();
  const visible = fields.filter((f) => !PROFILE_HIDDEN_SYSTEM_FIELDS.has(f.id));
  if (visible.length === 0) return null;

  const set = (patch: Partial<SystemDraft>) => onDraftChange((d) => ({ ...d, ...patch }));

  const editorFor = (fieldId: string, d: SystemDraft): React.ReactNode => {
    switch (fieldId) {
      case "sys:first_name":
        return (
          <Input
            aria-label={t("profile.system.firstName")}
            value={d.firstName}
            // Read the value now: React nulls `currentTarget` once the handler returns, and the
            // functional setState body executes after that.
            onChange={(e) => set({ firstName: e.target.value })}
          />
        );
      case "sys:last_name":
        return (
          <Input
            aria-label={t("profile.system.lastName")}
            value={d.lastName}
            onChange={(e) => set({ lastName: e.target.value })}
          />
        );
      case "sys:email":
        return (
          <Input
            type="email"
            aria-label={tCommon("fields.email")}
            value={d.email}
            onChange={(e) => set({ email: e.target.value })}
          />
        );
      case "sys:hire_date":
        return (
          <DatePicker
            value={d.hireDate}
            ariaLabel={t("profile.system.hireDate")}
            onChange={(value) => set({ hireDate: value })}
          />
        );
      case "sys:probation_end":
        return (
          <DatePicker
            value={d.probationEnd}
            ariaLabel={t("profile.system.probationEnd")}
            onChange={(value) => set({ probationEnd: value })}
          />
        );
      case "sys:contract_end":
        return (
          <DatePicker
            value={d.contractEnd}
            ariaLabel={t("profile.system.contractEnd")}
            onChange={(value) => set({ contractEnd: value })}
          />
        );
      case "sys:gender":
        return (
          <SearchableSelect
            aria-label={t("profile.system.gender")}
            options={[
              { value: NONE, label: tCommon("gender.notStated") },
              ...GENDERS.map((g) => ({ value: g, label: formatGender(tCommon, g) })),
            ]}
            value={d.gender}
            onChange={(v) => set({ gender: v ?? NONE })}
            clearable={false}
          />
        );
      case "sys:date_of_birth":
        return (
          <DatePicker
            value={d.dateOfBirth}
            ariaLabel={t("profile.system.dateOfBirth")}
            onChange={(value) => set({ dateOfBirth: value })}
          />
        );
      case "sys:preferred_name":
        return (
          <Input
            aria-label={t("profile.system.preferredName")}
            value={d.preferredName}
            maxLength={100}
            onChange={(e) => set({ preferredName: e.target.value })}
          />
        );
      case "sys:pronouns":
        return (
          <PronounsField
            ariaLabel={t("profile.system.pronouns")}
            value={d.pronouns === NONE ? "" : d.pronouns}
            onChange={(v) => set({ pronouns: v === "" ? NONE : v })}
          />
        );
      case "sys:manager":
        return (
          <UserPickerField
            value={d.manager}
            onChange={(manager) => set({ manager })}
          />
        );
      case "sys:job":
        return (
          <ReferenceSelect
            source="jobs"
            held={user.jobId ? { id: user.jobId, name: user.jobName ?? "" } : null}
            value={d.jobId}
            onChange={(jobId) => set({ jobId })}
          />
        );
      case "sys:office":
        return (
          <ReferenceSelect
            source="offices"
            held={user.office}
            value={d.officeId}
            onChange={(officeId) => set({ officeId })}
          />
        );
      case "sys:legal_entity":
        return (
          <ReferenceSelect
            source="legalEntities"
            held={user.legalEntity}
            value={d.legalEntityId}
            onChange={(legalEntityId) => set({ legalEntityId })}
          />
        );
      default:
        return null;
    }
  };

  return (
    <ProfileSectionCard title={title} actions={actions}>
      <div className="divide-y divide-divider">
        {visible.map((field) => {
          const editing = isEdit && draft !== null && canEditSystemField(user, field.id);
          // While the section is being edited, a derived field says where it is changed rather
          // than just sitting there unchangeable.
          const source = isEdit && field.derivedFrom ? fields.find((f) => f.id === field.derivedFrom) : undefined;

          return (
            <div
              key={field.id}
              className="grid grid-cols-[minmax(14rem,18rem)_1fr] panel-open:grid-cols-[minmax(7rem,40%)_minmax(0,1fr)] panel-open:[overflow-wrap:anywhere] items-center gap-5 py-3.5"
            >
              <div className="text-body text-tertiary">{field.label}</div>
              <div className="text-body text-primary">
                {editing && draft ? editorFor(field.id, draft) : (
                  <>
                    <PendingValue steps={pendingSteps(tCommon, scheduledChanges, field.id, currentValuesOf(user, field.id))}>
                      <SystemFieldValue user={user} field={field} />
                    </PendingValue>
                    <ProvenanceMarker
                      userId={user.id}
                      fieldId={field.id}
                      provenance={provenance}
                      canEdit={user.fieldAccess?.[field.id] === "EDIT"}
                      onReturned={() => void mutate(`/api/users/${user.id}`)}
                    />
                  </>
                )}
                {source ? (
                  <p className="m-0 mt-1 text-hint text-tertiary">
                    {t("profile.system.derivedFrom", { field: source.label, fieldLower: source.label.toLowerCase() })}
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </ProfileSectionCard>
  );
};

/** Picker for a single-valued reference, backed by the shared catalogue hook. */
const ReferenceSelect: React.FC<{
  source: ReferenceValueSource;
  /** What the person holds now. An archived one is no longer offered, yet they keep it, so it stays pickable. */
  held?: { id: string; name: string } | null;
  value: string;
  onChange: (value: string) => void;
}> = ({ source, held, value, onChange }) => {
  const tCommon = useTranslations("common");
  const { options, isLoading } = useReferenceOptions(source);
  const offered = options.map((option) => ({ value: option.id, label: option.label }));
  if (held && !offered.some((o) => o.value === held.id)) offered.push({ value: held.id, label: held.name });

  return (
    <SearchableSelect
      options={[
        { value: NONE, label: tCommon(NONE_LABEL_KEY) },
        ...offered,
      ]}
      value={value || null}
      onChange={(v) => onChange(v ?? NONE)}
      placeholder={isLoading ? tCommon("states.loading") : tCommon("actions.select")}
      disabled={isLoading}
      clearable={false}
    />
  );
};

const NotSet = () => {
  const tCommon = useTranslations("common");
  return <span className="text-tertiary">{tCommon("values.notSet")}</span>;
};

const RefChips: React.FC<{ values?: { id: string; name: string }[] }> = ({ values }) =>
  values?.length ? (
    <div className="flex flex-wrap gap-1.5">
      {values.map((v) => (
        <Badge key={v.id} variant="neutral">{v.name}</Badge>
      ))}
    </div>
  ) : (
    <NotSet />
  );

/**
 * Roles are the one system field with a write path that is not a plain input: the same
 * `AssignRolesModal` the roles settings page uses is reused here, so role management lives on the
 * person as well as in settings. Gated on PROFILE MANAGE — Java enforces it regardless.
 */
const RolesCell: React.FC<{ user: User }> = ({ user }) => {
  const tCommon = useTranslations("common");
  const { mutate } = useSWRConfig();
  const [isOpen, setIsOpen] = useState(false);
  // Read when the modal opens, not with the page: an employee viewing a profile may not list roles.
  const { data: allRoles } = useRoles({ enabled: isOpen });
  const assignRoles = useAssignUserRolesAction();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <RefChips values={user.roles}/>

      <PermissionGate resource="PEOPLE.PROFILE" action="MANAGE">
        <Button type="button" variant="ghost" size="sm" onClick={() => setIsOpen(true)}>
          {tCommon("actions.manage")}
        </Button>
      </PermissionGate>

      <AssignRolesModal
        isOpen={isOpen}
        user={isOpen ? { ...user, roles: user.roles ?? [] } : null}
        allRoles={allRoles ?? []}
        isLoading={assignRoles.isPending}
        errorMessage={
          assignRoles.error instanceof Error ? assignRoles.error.message : undefined
        }
        onCancelAction={() => setIsOpen(false)}
        onApplyAction={async (userId, roleIds) => {
          await assignRoles.mutateAsync({
            userId,
            roleIds,
            currentRoleIds: (user.roles ?? []).map((role) => role.id),
          });
          setIsOpen(false);
          await mutate(`/api/users/${user.id}`);
        }}
      />
    </div>
  );
};

/** Reads a system field's value off the user object. The one place that knows the mapping. */
const SystemFieldValue: React.FC<{ user: User; field: FieldDTO }> = ({ user, field }) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const formatDisplayDate = useDateFormatter();
  switch (field.id) {
    case "sys:first_name":
      return <>{user.firstName || <NotSet />}</>;
    case "sys:last_name":
      return <>{user.lastName || <NotSet />}</>;
    case "sys:email":
      return <>{user.email || <NotSet />}</>;
    case "sys:hire_date":
      return <>{formatDate(user.hireDate, formatDisplayDate) ?? <NotSet />}</>;
    case "sys:employment_type":
      return <>{formatEmploymentType(t, user.employmentType) ?? <NotSet />}</>;
    case "sys:probation_end":
      return <>{formatDate(user.probationEnd, formatDisplayDate) ?? <NotSet />}</>;
    case "sys:contract_end":
      return <>{formatDate(user.contractEnd, formatDisplayDate) ?? <NotSet />}</>;
    case "sys:termination_date":
      return <>{formatDate(user.terminationDate, formatDisplayDate) ?? <NotSet />}</>;
    // The whole date, year included, to whoever may see the field.
    case "sys:date_of_birth":
      return <>{formatDate(user.dateOfBirth, formatDisplayDate) ?? <NotSet />}</>;
    // Shown as a field of its own; where it replaces the first name elsewhere.
    case "sys:preferred_name":
      return <>{user.preferredName || <NotSet />}</>;
    case "sys:pronouns":
      return <>{user.pronouns ? formatPronouns(tCommon, user.pronouns) : <NotSet />}</>;
    // Empty is the person's gender not being stated, a value of its own in every report.
    case "sys:gender":
      return user.gender ? <>{formatGender(tCommon, user.gender)}</> : <span className="text-tertiary">{tCommon("gender.notStated")}</span>;
    case "sys:job":
      return <>{user.jobName || <NotSet />}</>;
    // Not in FIELDS_WITH_AN_EDITOR on purpose: the grade follows the position, so it changes by
    // changing the job, never on its own.
    case "sys:level":
      return <>{user.level?.name || <NotSet />}</>;
    case "sys:department":
      return <>{user.department?.name || <NotSet />}</>;
    case "sys:office":
      return <>{user.office?.name || <NotSet />}</>;
    case "sys:legal_entity":
      return <>{user.legalEntity?.name || <NotSet />}</>;
    case "sys:team":
      return <RefChips values={user.teams} />;
    case "sys:role":
      return <RolesCell user={user}/>;
    case "sys:calendar":
      return (
        <RefChips
          values={user.calendars?.map((c) => ({ id: c.id, name: c.name }))}
        />
      );
    // Read here, granted on the policy or in the Time Off tab: holding a policy is a dated assignment,
    // which a value picker on the profile could not express.
    case "sys:policy":
      return <RefChips values={user.policies} />;
    // Computed and read-only: switched on from Profile → Security, reset from the kebab — never typed here.
    case "sys:two_step":
      return user.twoStep ? <TwoStepBadge state={user.twoStep} /> : <NotSet />;
    case "sys:manager":
      return user.manager ? (
        <UserChip id={user.manager.id} name={user.manager.name} />
      ) : (
        <NotSet />
      );
    default:
      // A field registered on the backend that nothing here knows how to read yet.
      return isReferenceField(field) ? <NotSet /> : <NotSet />;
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
