"use client";

import * as React from "react";
import { useSWRConfig } from "swr";
import { useTranslations } from "next-intl";

import type { User } from "@/models/user/User";
import type { FieldDTO } from "@/models/user/fields";
import type { ScheduledChange } from "@/models/user/ScheduledChange";
import type { AssignmentProvenance } from "@/models/automations";
import { useDateFormatter } from "@/lib/date";
import { ProvenanceMarker } from "@/components/audience/assignment/provenance/ProvenanceMarker";
import { PendingValue } from "@/components/modules/organization/modules/profile/components/ScheduledChanges";
import { pendingSteps } from "@/models/user/scheduledChangeText";
import { SYSTEM_FIELDS, type SystemDraft } from "./systemFields";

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

/** Does the person hold nothing in this field? An empty field reads "Add" to an editor and only its name to a reader. */
export const isSystemFieldEmpty = (user: User, fieldId: string): boolean => !SYSTEM_FIELDS[fieldId]?.value(user);

/** The editor of one built-in field over the page's draft; null for a field this form cannot write. */
export const SystemFieldEditor: React.FC<{
  user: User;
  field: FieldDTO;
  draft: SystemDraft;
  onDraftChange: (update: (draft: SystemDraft) => SystemDraft) => void;
  invalid?: boolean;
}> = ({ user, field, draft, onDraftChange, invalid }) => {
  const Editor = SYSTEM_FIELDS[field.id]?.edit?.Editor;
  return Editor
    ? <Editor user={user} label={field.label} draft={draft} invalid={invalid} onEdit={(part) => onDraftChange((d) => ({ ...d, ...part }))} />
    : null;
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
      <PendingValue steps={pendingSteps(tCommon, scheduledChanges, field.id, SYSTEM_FIELDS[field.id]?.held?.(user) ?? [])}>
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

/** A system field's value alone. `plain` is its words, for the line that says what a changed field was. */
export const SystemFieldText: React.FC<{ user: User; field: FieldDTO; plain?: boolean }> = ({ user, field, plain = false }) => {
  const t = useTranslations("common");
  const date = useDateFormatter();
  const record = SYSTEM_FIELDS[field.id];
  if (!record) return null;
  if (record.View && !plain) return <record.View user={user} />;
  const value = record.value(user);
  return value ? <>{record.words ? record.words(value, { t, date }) : value}</> : null;
};
