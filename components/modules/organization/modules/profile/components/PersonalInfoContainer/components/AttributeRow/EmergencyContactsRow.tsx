"use client";

import { useTranslations } from "next-intl";
import { FieldError } from "@/components/desact/field-error";
import { isAttributeEmpty } from "@/components/modules/attributeField/profile";
import { parseObjectFields } from "@/models/attribute/objectFields";
import { attrRowId } from "../../drafts";
import { ChangedFieldNote } from "../ChangedFieldNote";
import { ApprovalNote, ChangeLine } from "../ProfileChange";
import { EmergencyContactsEditor, EmergencyContactsView } from "../RecordLists";
import { RecordRow } from "../SectionCard";
import type { AttributeRowProps } from "./AttributeRow";

const FIRST_CONTACT = [{}];

/** The emergency contacts are the whole card: each contact an entry, no row label of their own. */
export function EmergencyContactsRow({
  attribute, custom, isEditing, clashes, onEditAction, change, onTakeBack, approvalNote, asked,
}: Omit<AttributeRowProps, "user">) {
  const t = useTranslations("organization");
  const id = attrRowId(attribute.id);
  const editable = custom.editableIds.has(attribute.id);
  const value = custom.valueOf(attribute.id);
  if (isEditing && editable) {
    return (
      <div data-record-field={id} data-record-error={custom.errors.has(attribute.id) || undefined}>
        <EmergencyContactsEditor
          fields={parseObjectFields(attribute.objectFields)}
          // Asked for, the first contact is there to be written, with nothing to press before it.
          value={asked && isAttributeEmpty(attribute, custom.draft[attribute.id]) ? FIRST_CONTACT : custom.draft[attribute.id]}
          onChange={(records) => custom.set(attribute.id, records)}
        />
        <FieldError>{custom.errors.get(attribute.id)}</FieldError>
        {!asked && custom.changedIds.has(attribute.id) && (
          <ChangedFieldNote clash={clashes.has(id)} onUndo={() => custom.undo(attribute.id)}/>
        )}
        {approvalNote && (asked || custom.changedIds.has(attribute.id)) && <ApprovalNote/>}
      </div>
    );
  }
  const line = (held: boolean) => change && !isEditing && (
    <ChangeLine change={change} held={held} onTakeBack={onTakeBack} onChange={() => onEditAction(id)}/>
  );
  if (isAttributeEmpty(attribute, value)) {
    if (change && !isEditing) {
      return (
        <div data-record-field={id} className="py-2.5">
          {change.status === "WAITING" && (
            <EmergencyContactsView fields={parseObjectFields(attribute.objectFields)} value={custom.initial[attribute.id]}/>
          )}
          {line(false)}
        </div>
      );
    }
    // A list that holds nothing yet says so to whoever may fill it; its Add is in Edit, beside the list.
    return editable && !isEditing
      ? <p data-record-field={id} className="py-2.5 text-record text-tertiary">{t("profile.record.noEmergencyContacts")}</p>
      : <RecordRow label={attribute.name} state="absent" fieldId={id}/>;
  }
  return (
    <div data-record-field={id}>
      <EmergencyContactsView fields={parseObjectFields(attribute.objectFields)} value={value} onAdd={editable && !isEditing ? () => onEditAction(id) : undefined}/>
      {line(true)}
    </div>
  );
}
