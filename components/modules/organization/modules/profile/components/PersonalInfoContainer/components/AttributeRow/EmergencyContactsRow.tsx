"use client";

import { useTranslations } from "next-intl";
import { FieldError } from "@/components/desact/field-error";
import { isAttributeEmpty } from "@/components/modules/attributeField/profile";
import { parseObjectFields } from "@/models/attribute/objectFields";
import { attrRowId } from "../../drafts";
import { ChangedFieldNote } from "../ChangedFieldNote";
import { EmergencyContactsEditor, EmergencyContactsView } from "../RecordLists";
import { RecordRow } from "../SectionCard";
import type { AttributeRowProps } from "./AttributeRow";

/** The emergency contacts are the whole card: each contact an entry, no row label of their own. */
export function EmergencyContactsRow({ attribute, custom, isEditing, clashes, onEditAction }: Omit<AttributeRowProps, "user">) {
  const t = useTranslations("organization");
  const id = attrRowId(attribute.id);
  const editable = custom.editableIds.has(attribute.id);
  const value = custom.initial[attribute.id];
  if (isEditing && editable) {
    return (
      <div data-record-field={id} data-record-error={custom.errors.has(attribute.id) || undefined}>
        <EmergencyContactsEditor
          fields={parseObjectFields(attribute.objectFields)}
          value={custom.draft[attribute.id]}
          onChange={(records) => custom.set(attribute.id, records)}
        />
        <FieldError>{custom.errors.get(attribute.id)}</FieldError>
        {custom.changedIds.has(attribute.id) && (
          <ChangedFieldNote clash={clashes.has(id)} onUndo={() => custom.undo(attribute.id)}/>
        )}
      </div>
    );
  }
  if (isAttributeEmpty(attribute, value)) {
    // A list that holds nothing yet says so to whoever may fill it; its Add is in Edit, beside the list.
    return editable && !isEditing
      ? <p data-record-field={id} className="py-2.5 text-record text-tertiary">{t("profile.record.noEmergencyContacts")}</p>
      : <RecordRow label={attribute.name} state="absent" fieldId={id}/>;
  }
  return (
    <div data-record-field={id}>
      <EmergencyContactsView fields={parseObjectFields(attribute.objectFields)} value={value} onAdd={editable && !isEditing ? () => onEditAction(id) : undefined}/>
    </div>
  );
}
