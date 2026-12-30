"use client";

import { useTranslations } from "next-intl";
import { FieldError } from "@/components/desact/field-error";
import type { FieldDTO } from "@/models/user/fields";
import type { User } from "@/models/user/User";
import type { SystemFieldsDraft } from "../../drafts";
import { AddFieldButton } from "../AddFieldButton";
import { ChangedFieldNote } from "../ChangedFieldNote";
import { ApprovalNote, ChangeLine, type RowChange } from "../ProfileChange";
import { RecordRow } from "../SectionCard";
import {
  canEditSystemField,
  isSystemFieldEmpty,
  isSystemFieldRequired,
  SYSTEM_FIELDS,
  SystemFieldEditor,
  SystemFieldText,
  SystemFieldValue,
} from "../SystemField";

type ValueProps = React.ComponentProps<typeof SystemFieldValue>;

/** A built-in field of the record: its value, its editor in Edit, or "Add" when it is empty and may be filled. */
export function SystemRow({
  user, field, system, isEditing, requiredFields, clashes, scheduledChanges, provenance, onEditAction, change, onTakeBack, approvalNote, asked,
}: {
  user: User;
  field: FieldDTO;
  system: SystemFieldsDraft;
  isEditing: boolean;
  requiredFields: ReadonlySet<string>;
  clashes: ReadonlySet<string>;
  scheduledChanges: ValueProps["scheduledChanges"];
  provenance: ValueProps["provenance"];
  onEditAction: (fieldId: string) => void;
} & RowChange) {
  const t = useTranslations("organization");
  const id = field.id;
  // The level is the job's grade: with no job there is no level to show or add.
  if (id === "sys:level" && !user.jobId) return null;
  const heading = SYSTEM_FIELDS[id]?.heading;
  const label = heading ? t(`profile.record.fields.${heading}`) : field.label;
  const editable = canEditSystemField(user, id);
  // The record with what waits in it: what Edit starts from.
  const base = system.base ?? user;

  if (isEditing && editable && system.draft) {
    const error = system.errors.get(id);
    return (
      <RecordRow label={label} state="edit" required={isSystemFieldRequired(id, requiredFields)} fieldId={id} invalid={Boolean(error)}>
        <SystemFieldEditor
          user={user}
          field={{ ...field, label }}
          draft={system.draft}
          invalid={Boolean(error)}
          onDraftChange={(update) => {
            system.update(update);
            system.clearRefusal(id);
          }}
        />
        <FieldError>{error}</FieldError>
        {!asked && system.changedIds.has(id) && (
          <ChangedFieldNote
            clash={clashes.has(id)}
            was={isSystemFieldEmpty(base, id) ? null : <SystemFieldText user={base} field={field} plain/>}
            onUndo={() => system.undo(id)}
          />
        )}
        {approvalNote && (asked || system.changedIds.has(id)) && <ApprovalNote/>}
      </RecordRow>
    );
  }

  const waits = <SystemFieldText user={base} field={field} plain/>;
  const line = (held: boolean) => change && !isEditing && (
    <ChangeLine change={change} held={held} value={waits} onTakeBack={onTakeBack} onChange={() => onEditAction(id)}/>
  );
  if (isSystemFieldEmpty(user, id)) {
    if (change && !isEditing) {
      return <RecordRow label={label} fieldId={id}>{change.status === "WAITING" && waits}{line(false)}</RecordRow>;
    }
    return editable && !isEditing
      ? <RecordRow label={label} fieldId={id}><AddFieldButton label={label} onClick={() => onEditAction(id)}/></RecordRow>
      : <RecordRow label={label} state="absent" fieldId={id}/>;
  }

  return (
    <RecordRow label={label} fieldId={id}>
      <SystemFieldValue user={user} field={field} scheduledChanges={scheduledChanges} provenance={provenance}/>
      {line(true)}
    </RecordRow>
  );
}
