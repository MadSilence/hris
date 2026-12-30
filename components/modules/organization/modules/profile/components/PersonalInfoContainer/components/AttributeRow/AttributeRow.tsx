"use client";

import { FieldError } from "@/components/desact/field-error";
import { AttributeFieldInput, AttributeFieldView, isAttributeEmpty, NamedGroup } from "@/components/modules/attributeField/profile";
import { resolveMultiOptions } from "@/components/modules/attributeField/reading";
import { AttributeType } from "@/models/attribute";
import type { Attribute } from "@/models/attribute/Attribute";
import { givenName } from "@/models/user/personName";
import type { User } from "@/models/user/User";
import { parseObjectFields } from "@/models/attribute/objectFields";
import { attrRowId, type CustomFieldsDraft } from "../../drafts";
import { AddFieldButton } from "../AddFieldButton";
import { ChangedFieldNote } from "../ChangedFieldNote";
import { ApprovalNote, ChangeLine, type RowChange } from "../ProfileChange";
import { EmergencyContactsView, EntryListEditor, EntryListView } from "../RecordLists";
import { RecordRow } from "../SectionCard";
import { RecordTags } from "../SystemField";

/** What a hidden bank value reads as: the same dots whatever its length, so the dots give nothing away. */
const HIDDEN_VALUE = "•••• ••••";

/** A value as this tab reads it: seeded lists as entries, choices as outlined tags. */
export function AttributeValue({ attribute, value }: { attribute: Attribute; value: unknown }) {
  if (attribute.systemKey === "EMERGENCY_CONTACTS") {
    return <EmergencyContactsView fields={parseObjectFields(attribute.objectFields)} value={value}/>;
  }
  if (attribute.systemKey === "EDUCATION") return <EntryListView kind="education" value={value}/>;
  if (attribute.systemKey === "CERTIFICATES") return <EntryListView kind="certificates" value={value}/>;
  if (attribute.type === AttributeType.MULTI_SELECT) {
    return <RecordTags values={resolveMultiOptions(attribute, value).map((o) => ({ id: o.key, name: o.label }))}/>;
  }
  return <AttributeFieldView attribute={attribute} rawValue={value}/>;
}

function AttributeEditor({ user, attribute, custom }: { user: User; attribute: Attribute; custom: CustomFieldsDraft }) {
  const onChange = (v: unknown) => custom.set(attribute.id, v);
  if (attribute.systemKey === "EDUCATION" || attribute.systemKey === "CERTIFICATES") {
    return (
      <NamedGroup name={attribute.name}>
        <EntryListEditor
          kind={attribute.systemKey === "EDUCATION" ? "education" : "certificates"}
          value={custom.draft[attribute.id]}
          onChange={onChange}
        />
      </NamedGroup>
    );
  }
  return (
    <AttributeFieldInput
      attribute={attribute}
      rawValue={custom.draft[attribute.id]}
      onChange={onChange}
      invalid={Boolean(custom.errors.get(attribute.id))}
      owner={{ id: user.id, name: givenName(user) || user.firstName || "" }}
    />
  );
}

export type AttributeRowProps = {
  user: User;
  attribute: Attribute;
  custom: CustomFieldsDraft;
  isEditing: boolean;
  clashes: ReadonlySet<string>;
  onEditAction: (fieldId: string) => void;
} & RowChange;

/** A field the company made. `hidden`: a colleague's bank detail nobody has asked to see yet. */
export function AttributeRow({
  user, attribute, custom, isEditing, clashes, hidden, onEditAction, change, onTakeBack, approvalNote, asked,
}: AttributeRowProps & { hidden: boolean }) {
  const id = attrRowId(attribute.id);
  const label = attribute.name;
  const editable = custom.editableIds.has(attribute.id);

  if (isEditing && editable) {
    const error = custom.errors.get(attribute.id);
    const was = custom.initial[attribute.id];
    // A list's old value is a whole list: its line says only Undo.
    const isList = attribute.type === AttributeType.OBJECT;
    return (
      <RecordRow label={label} state="edit" required={Boolean(attribute.required)} fieldId={id} invalid={Boolean(error)}>
        <AttributeEditor user={user} attribute={attribute} custom={custom}/>
        {attribute.description && <p className="mt-1.5 text-hint text-tertiary">{attribute.description}</p>}
        <FieldError>{error}</FieldError>
        {!asked && custom.changedIds.has(attribute.id) && (
          <ChangedFieldNote
            clash={clashes.has(id)}
            was={isList || isAttributeEmpty(attribute, was) ? null : <AttributeFieldView attribute={attribute} rawValue={was}/>}
            onUndo={() => custom.undo(attribute.id)}
          />
        )}
        {approvalNote && (asked || custom.changedIds.has(attribute.id)) && <ApprovalNote/>}
      </RecordRow>
    );
  }

  if (hidden) {
    return (
      <RecordRow label={label} fieldId={id}>
        <span className="text-tertiary">{HIDDEN_VALUE}</span>
      </RecordRow>
    );
  }

  const value = custom.valueOf(attribute.id);
  const waits = custom.initial[attribute.id];
  const line = (held: boolean) => change && (
    <ChangeLine
      change={change}
      held={held}
      // A list has no one line of words to be named by.
      value={attribute.type === AttributeType.OBJECT || attribute.type === AttributeType.ADDRESS ? null : <AttributeFieldView attribute={attribute} rawValue={waits}/>}
      onTakeBack={onTakeBack}
      onChange={() => onEditAction(id)}
    />
  );
  if (isAttributeEmpty(attribute, value)) {
    if (change && !isEditing) {
      return (
        <RecordRow label={label} fieldId={id}>
          {change.status === "WAITING" && <AttributeValue attribute={attribute} value={waits}/>}
          {line(false)}
        </RecordRow>
      );
    }
    if (!editable || isEditing) return <RecordRow label={label} state="absent" fieldId={id}/>;
    return <RecordRow label={label} fieldId={id}><AddFieldButton label={label} onClick={() => onEditAction(id)}/></RecordRow>;
  }

  return (
    <RecordRow label={label} fieldId={id}>
      <AttributeValue attribute={attribute} value={value}/>
      {!isEditing && line(true)}
    </RecordRow>
  );
}
