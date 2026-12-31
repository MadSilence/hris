import type { ProfileChange } from "@/models/profileChanges";
import { mayWrite } from "@/models/user/fields";
import type { User } from "@/models/user/User";
import { NONE_VALUE } from "@/models/select";
import type { UpdateUserActionInput } from "@/components/modules/organization/modules/profile/actions/updateUserAction";
import { PROBATION_STATUS, SYSTEM_FIELDS, type EditedField, type SystemDraft, type SystemFieldProblem } from "./systemFields";

/** What the profile's draft of the built-in fields starts as, what changed in it, and what goes on the wire. */
const EDITED: [string, EditedField][] = Object.entries(SYSTEM_FIELDS).flatMap(([id, { edit }]) => (edit ? [[id, edit] as [string, EditedField]] : []));

/** The built-in fields whose change can wait for approval, as the person's record holds them. */
export const CAN_WAIT = {
  "sys:first_name": "firstName",
  "sys:last_name": "lastName",
  "sys:gender": "gender",
  "sys:date_of_birth": "dateOfBirth",
} as const satisfies Record<string, keyof User>;

/** The record with what waits for approval in the place of what is in force. */
export const withWaiting = (user: User, waiting: readonly ProfileChange[]): User => {
  const values = waiting.flatMap(({ field, value }) => (field in CAN_WAIT ? [[CAN_WAIT[field as keyof typeof CAN_WAIT], value]] : []));
  return values.length === 0 ? user : { ...user, ...Object.fromEntries(values) };
};

/** Editable here = this form has an editor for it *and* the server says the caller may write it, approved or not. */
export const canEditSystemField = (user: User, fieldId: string): boolean =>
  Boolean(SYSTEM_FIELDS[fieldId]?.edit)
  && mayWrite(user.fieldAccess?.[fieldId === PROBATION_STATUS ? "sys:probation_end" : fieldId]);

export const systemDraftOf = (user: User): SystemDraft =>
  Object.assign({}, ...EDITED.map(([, field]) => field.start(user))) as SystemDraft;

/**
 * The system fields that moved *and* that the caller may write. The second half matters: the server
 * refuses a patch carrying a field the caller may not write — whole, not partly — so sending one is
 * not a rejected field, it is a rejected save.
 */
export const changedSystemFields = (user: User, draft: SystemDraft | null): string[] => {
  if (!draft) return [];
  const initial = systemDraftOf(user);
  return EDITED.filter(([id, field]) => canEditSystemField(user, id) && field.changed(draft, initial)).map(([id]) => id);
};

/**
 * The system half of the patch: only what changed. The version editing started from is the
 * container's to add — it covers the whole page, not only the built-in fields.
 */
export const systemPatchOf = (user: User, draft: SystemDraft | null): Partial<UpdateUserActionInput> =>
  draft ? Object.assign({}, ...changedSystemFields(user, draft).map((id) => SYSTEM_FIELDS[id].edit?.write(draft))) : {};

/** The draft with one field back at the value it was loaded with. */
export const undoSystemField = (user: User, draft: SystemDraft, fieldId: string): SystemDraft => ({
  ...draft,
  ...SYSTEM_FIELDS[fieldId]?.edit?.start(user),
});

/** The draft over a newer record: what was typed stays, every untouched field takes the record's new value. */
export const rebaseSystemDraft = (before: User, after: User, draft: SystemDraft): SystemDraft => {
  const initial = systemDraftOf(before);
  return Object.assign({}, draft, ...EDITED.filter(([, field]) => !field.changed(draft, initial)).map(([, field]) => field.start(after)));
};

/** What the reader typed and somebody else changed meanwhile, to a different value. */
export const clashingSystemFields = (before: User, after: User, draft: SystemDraft): string[] => {
  const [was, now] = [systemDraftOf(before), systemDraftOf(after)];
  return EDITED.filter(([, { changed }]) => changed(draft, was) && changed(now, was) && changed(draft, now)).map(([id]) => id);
};

/**
 * May not be emptied once it holds a value — the star beside the label. A new hire's empty one does not hold the save
 * up. `required`: what the company requires on its profiles.
 */
export const isSystemFieldRequired = (fieldId: string, required: ReadonlySet<string>): boolean =>
  Boolean(SYSTEM_FIELDS[fieldId]?.edit?.neverEmptied) || required.has(fieldId);

const isBlankDraft = (value: SystemDraft[keyof SystemDraft]): boolean =>
  value == null || (typeof value === "string" && value.trim() === "") || value === NONE_VALUE || (Array.isArray(value) && value.length === 0);

/** What is wrong with one editable field of the draft, or null. Only fields the caller may write are checked. */
export const systemFieldProblem = (
  user: User,
  draft: SystemDraft | null,
  fieldId: string,
  required: ReadonlySet<string>,
): SystemFieldProblem | null => {
  const field = SYSTEM_FIELDS[fieldId]?.edit;
  if (!draft || !field || !canEditSystemField(user, fieldId)) return null;
  if (isSystemFieldRequired(fieldId, required) && isBlankDraft(draft[field.key]) && !isBlankDraft(systemDraftOf(user)[field.key])) {
    return "cannotClear";
  }
  return field.problem(draft);
};
