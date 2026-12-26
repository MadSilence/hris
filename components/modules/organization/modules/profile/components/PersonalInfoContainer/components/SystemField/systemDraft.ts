import type { User } from "@/models/user/User";
import type { PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { NONE_VALUE } from "@/models/select";
import type { UpdateUserActionInput } from "@/components/modules/organization/modules/profile/actions/updateUserAction";

/**
 * The built-in fields' half of the profile's one draft, which the container owns. This file is the pure part — what
 * the draft starts as, what changed, what goes on the wire — so it can be tested without rendering a form.
 */

/**
 * System fields this form knows how to edit — a statement about the editors, not about permissions.
 * Whether the caller may write one is `fieldAccess`, resolved by the server per field and per person;
 * a field absent from this set has no write path from the profile at all, which is why `sys:level`
 * is not here (a grade follows the position and changes with it).
 */
export const FIELDS_WITH_AN_EDITOR = new Set([
  "sys:first_name",
  "sys:last_name",
  "sys:email",
  "sys:hire_date",
  "sys:probation_end",
  "sys:contract_end",
  "sys:date_of_birth",
  "sys:preferred_name",
  "sys:pronouns",
  "sys:gender",
  "sys:manager",
  "sys:job",
  "sys:office",
  "sys:legal_entity",
  "sys:department",
  "sys:team",
  "sys:employment_type",
]);

/** The probation status is no field of its own: it is written, and granted, with the end date. */
export const PROBATION_STATUS = "probationStatus";

/** Editable here = this form has an editor for it *and* the server says the caller may write it. */
export const canEditSystemField = (user: User, fieldId: string): boolean =>
  fieldId === PROBATION_STATUS
    ? canEditSystemField(user, "sys:probation_end")
    : FIELDS_WITH_AN_EDITOR.has(fieldId) && user.fieldAccess?.[fieldId] === "EDIT";

export type SystemDraft = {
  firstName: string;
  lastName: string;
  email: string;
  hireDate: string;
  probationEnd: string;
  /** The status as it stands; only a different one picked is sent. */
  probationStatus: string;
  /** Empty = open-ended; cleared on the wire by naming it in `clear`. */
  contractEnd: string;
  dateOfBirth: string;
  /** Empty = goes by the first name; sent as `""`, which clears it. */
  preferredName: string;
  /** SHE / HE / THEY, or `NONE_VALUE` for not said — sent as `""`, which clears it. */
  pronouns: string;
  /** A code of `GENDERS`, or `NONE_VALUE` for not stated — sent as `""`, which clears it. */
  gender: string;
  manager: PickedUser | null;
  jobId: string;
  officeId: string;
  legalEntityId: string;
  departmentId: string;
  /** Every team, in the order they were picked; compared as a set. */
  teamIds: string[];
  employmentType: string;
};

/** The `yyyy-MM-dd` the date field speaks — a transport shape, not something anyone reads. */
const toDateInput = (iso?: string | null) => (iso ? iso.slice(0, 10) : "");

export const systemDraftOf = (user: User): SystemDraft => ({
  firstName: user.firstName ?? "",
  lastName: user.lastName ?? "",
  email: user.email ?? "",
  hireDate: toDateInput(user.hireDate),
  probationEnd: toDateInput(user.probationEnd),
  probationStatus: user.probationStatus ?? "",
  contractEnd: toDateInput(user.contractEnd),
  dateOfBirth: toDateInput(user.dateOfBirth),
  preferredName: user.preferredName ?? "",
  pronouns: user.pronouns ?? NONE_VALUE,
  gender: user.gender ?? NONE_VALUE,
  manager: user.manager
    ? { id: user.manager.id, firstName: user.manager.name, avatarUrl: user.manager.avatarUrl }
    : null,
  jobId: user.jobId ?? NONE_VALUE,
  officeId: user.office?.id ?? NONE_VALUE,
  legalEntityId: user.legalEntity?.id ?? NONE_VALUE,
  departmentId: user.department?.id ?? NONE_VALUE,
  teamIds: (user.teams ?? []).map((team) => team.id),
  employmentType: user.employmentType ?? NONE_VALUE,
});

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((id) => b.includes(id));

/** `NONE` back to the wire value: `null` clears the association. */
const idOrNull = (value: string): string | null => (value === NONE_VALUE ? null : value);

/** Each editable field: how to tell it moved, and what it sends when it did. */
const FIELD_WRITERS: Record<
  string,
  {
    changed: (draft: SystemDraft, initial: SystemDraft) => boolean;
    write: (draft: SystemDraft) => Partial<UpdateUserActionInput>;
  }
> = {
  "sys:first_name": {
    changed: (d, i) => d.firstName.trim() !== i.firstName.trim(),
    write: (d) => ({ firstName: d.firstName.trim() }),
  },
  "sys:last_name": {
    changed: (d, i) => d.lastName.trim() !== i.lastName.trim(),
    write: (d) => ({ lastName: d.lastName.trim() }),
  },
  "sys:email": {
    changed: (d, i) => d.email.trim() !== i.email.trim(),
    write: (d) => ({ email: d.email.trim() }),
  },
  "sys:hire_date": {
    changed: (d, i) => d.hireDate !== i.hireDate,
    write: (d) => ({ hireDate: d.hireDate }),
  },
  "sys:probation_end": {
    changed: (d, i) => d.probationEnd !== i.probationEnd,
    write: (d) => ({ probationEnd: d.probationEnd || null }),
  },
  [PROBATION_STATUS]: {
    changed: (d, i) => d.probationStatus !== i.probationStatus,
    write: (d) => ({ probationStatus: d.probationStatus }),
  },
  "sys:contract_end": {
    changed: (d, i) => d.contractEnd !== i.contractEnd,
    write: (d) => ({ contractEnd: d.contractEnd || null }),
  },
  "sys:gender": {
    changed: (d, i) => d.gender !== i.gender,
    write: (d) => ({ gender: d.gender === NONE_VALUE ? "" : d.gender }),
  },
  "sys:date_of_birth": {
    changed: (d, i) => d.dateOfBirth !== i.dateOfBirth,
    write: (d) => ({ dateOfBirth: d.dateOfBirth || null }),
  },
  "sys:preferred_name": {
    changed: (d, i) => d.preferredName.trim() !== i.preferredName.trim(),
    write: (d) => ({ preferredName: d.preferredName.trim() }),
  },
  "sys:pronouns": {
    changed: (d, i) => d.pronouns.trim() !== i.pronouns.trim(),
    write: (d) => ({ pronouns: d.pronouns === NONE_VALUE ? "" : d.pronouns.trim() }),
  },
  "sys:manager": {
    changed: (d, i) => (d.manager?.id ?? null) !== (i.manager?.id ?? null),
    write: (d) => ({ managerId: d.manager?.id ?? null }),
  },
  "sys:job": {
    changed: (d, i) => d.jobId !== i.jobId,
    write: (d) => ({ jobId: idOrNull(d.jobId) }),
  },
  "sys:office": {
    changed: (d, i) => d.officeId !== i.officeId,
    write: (d) => ({ officeId: idOrNull(d.officeId) }),
  },
  "sys:legal_entity": {
    changed: (d, i) => d.legalEntityId !== i.legalEntityId,
    write: (d) => ({ legalEntityId: idOrNull(d.legalEntityId) }),
  },
  // A department and an employment type cannot be emptied on the server: an emptied draft is the field's own error.
  "sys:department": {
    changed: (d, i) => d.departmentId !== i.departmentId && d.departmentId !== NONE_VALUE,
    write: (d) => ({ departmentId: d.departmentId }),
  },
  "sys:team": {
    changed: (d, i) => !sameSet(d.teamIds, i.teamIds),
    write: (d) => ({ teamIds: d.teamIds }),
  },
  "sys:employment_type": {
    changed: (d, i) => d.employmentType !== i.employmentType && d.employmentType !== NONE_VALUE,
    write: (d) => ({ employmentType: d.employmentType }),
  },
};

/**
 * The system fields that moved *and* that the caller may write. The second half matters: the server
 * refuses a patch carrying a field the caller may not write — whole, not partly — so sending one is
 * not a rejected field, it is a rejected save.
 */
export const changedSystemFields = (user: User, draft: SystemDraft | null): string[] => {
  if (!draft) return [];
  const initial = systemDraftOf(user);
  return Object.keys(FIELD_WRITERS).filter(
    (fieldId) => canEditSystemField(user, fieldId) && FIELD_WRITERS[fieldId].changed(draft, initial)
  );
};

/**
 * The system half of the patch: only what changed. The version editing started from is the
 * container's to add — it covers the whole page, not only the built-in fields.
 */
export const systemPatchOf = (
  user: User,
  draft: SystemDraft | null
): Partial<UpdateUserActionInput> => {
  if (!draft) return {};
  return changedSystemFields(user, draft).reduce<Partial<UpdateUserActionInput>>(
    (patch, fieldId) => ({ ...patch, ...FIELD_WRITERS[fieldId].write(draft) }),
    {}
  );
};

/** Which part of the draft each editable field writes — what Undo puts back. */
const DRAFT_KEY: Record<string, keyof SystemDraft> = {
  "sys:first_name": "firstName",
  "sys:last_name": "lastName",
  "sys:email": "email",
  "sys:hire_date": "hireDate",
  "sys:probation_end": "probationEnd",
  [PROBATION_STATUS]: "probationStatus",
  "sys:contract_end": "contractEnd",
  "sys:date_of_birth": "dateOfBirth",
  "sys:preferred_name": "preferredName",
  "sys:pronouns": "pronouns",
  "sys:gender": "gender",
  "sys:manager": "manager",
  "sys:job": "jobId",
  "sys:office": "officeId",
  "sys:legal_entity": "legalEntityId",
  "sys:department": "departmentId",
  "sys:team": "teamIds",
  "sys:employment_type": "employmentType",
};

/** The draft with one field back at the value it was loaded with. */
export const undoSystemField = (user: User, draft: SystemDraft, fieldId: string): SystemDraft => {
  const key = DRAFT_KEY[fieldId];
  if (!key) return draft;
  return { ...draft, [key]: systemDraftOf(user)[key] };
};

/** The draft over a newer record: what was typed stays, every untouched field takes the record's new value. */
export const rebaseSystemDraft = (before: User, after: User, draft: SystemDraft): SystemDraft => {
  const initial = systemDraftOf(before);
  return Object.keys(DRAFT_KEY)
    .filter((fieldId) => !FIELD_WRITERS[fieldId].changed(draft, initial))
    .reduce((next, fieldId) => undoSystemField(after, next, fieldId), draft);
};

/** What the reader typed and somebody else changed meanwhile, to a different value. */
export const clashingSystemFields = (before: User, after: User, draft: SystemDraft): string[] => {
  const [was, now] = [systemDraftOf(before), systemDraftOf(after)];
  return Object.values(FIELD_WRITERS).flatMap(({ changed }, index) =>
    changed(draft, was) && changed(now, was) && changed(draft, now) ? [Object.keys(FIELD_WRITERS)[index]] : []);
};

/** The product stands on these, or their write has no way to empty them, whatever the company set. */
const NEVER_EMPTIED = new Set([
  "sys:first_name",
  "sys:last_name",
  "sys:email",
  "sys:hire_date",
  "sys:department",
  "sys:employment_type",
]);

/**
 * May not be emptied once it holds a value — the star beside the label. A new hire's empty one does not hold the save
 * up. `required`: what the company requires on its profiles.
 */
export const isSystemFieldRequired = (fieldId: string, required: ReadonlySet<string>): boolean =>
  NEVER_EMPTIED.has(fieldId) || required.has(fieldId);

const isBlankDraft = (value: SystemDraft[keyof SystemDraft]): boolean =>
  value == null || (typeof value === "string" && value.trim() === "") || value === NONE_VALUE || (Array.isArray(value) && value.length === 0);

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export type SystemFieldProblem = "cannotClear" | "email";

/** What is wrong with one editable field of the draft, or null. Only fields the caller may write are checked. */
export const systemFieldProblem = (
  user: User,
  draft: SystemDraft | null,
  fieldId: string,
  required: ReadonlySet<string>,
): SystemFieldProblem | null => {
  if (!draft || !canEditSystemField(user, fieldId)) return null;
  const key = DRAFT_KEY[fieldId];
  if (!key) return null;
  const value = draft[key];
  if (isSystemFieldRequired(fieldId, required) && isBlankDraft(value) && !isBlankDraft(systemDraftOf(user)[key])) {
    return "cannotClear";
  }
  if (fieldId === "sys:email" && typeof value === "string" && value !== "" && !EMAIL.test(value.trim())) return "email";
  return null;
};
