"use client";

import * as React from "react";
import { useState } from "react";
import { useSWRConfig } from "swr";
import { useTranslations } from "next-intl";

import type { User } from "@/models/user/User";
import type { ReferenceValueSource } from "@/models/user/fields";
import { useReferenceOptions } from "@/components/hooks/useReferenceOptions";
import { Combobox } from "@/components/ui/Combobox";
import { Button } from "@/components/desact/button";
import { PersonRolesDialog } from "@/components/modules/settings/modules/roles/page/PersonRolesDialog";
import { formatDisplayRange, useDateFormatter } from "@/lib/date";
import { NONE_LABEL_KEY, NONE_VALUE } from "@/models/select";
import { useLeaveBefore } from "@/components/modules/organization/modules/profile/hooks/useUserEmployments";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { durationOf } from "@/components/modules/organization/modules/profile/lib/tenure";

/** Time off filed for days before the start date being typed. */
export const LeaveBeforeStart: React.FC<{ user: User; startDate: string | null | undefined }> = ({ user, startDate }) => {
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

/** Every team the person is in, as removable chips; a team since archived stays theirs and stays listed. */
export const TeamsPicker: React.FC<{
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

/** Picker for a single-valued reference, backed by the shared catalogue hook. */
export const ReferenceSelect: React.FC<{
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
      options={required ? offered : [{ value: NONE_VALUE, label: tCommon(NONE_LABEL_KEY) }, ...offered]}
      value={value === NONE_VALUE ? null : value || null}
      onChange={(v) => onChange(v ?? NONE_VALUE)}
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
export const RolesCell: React.FC<{ user: User }> = ({ user }) => {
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
export const StartDate: React.FC<{ user: User }> = ({ user }) => {
  const t = useTranslations("organization");
  const formatDisplayDate = useDateFormatter();
  const span = durationOf(t, user.hireDate, undefined, user.terminationDate);
  return (
    <>
      {user.hireDate && formatDisplayDate(user.hireDate, { style: "medium" })}
      {span && <span className="ml-1.5 font-normal text-secondary" suppressHydrationWarning>({span})</span>}
    </>
  );
};
