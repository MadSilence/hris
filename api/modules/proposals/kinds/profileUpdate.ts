import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import type { PatchUserPayload } from "@/api/modules/users/clients/hrisApiUsersClient";
import { toPatchPayload, type ProfilePatch } from "@/api/modules/users/toPatchPayload";
import { attributeIdOf } from "@/models/attribute";
import { AttributeType } from "@/models/attribute/AttributeType";
import type { FieldDTO } from "@/models/user/fields";
import type { User } from "@/models/user/User";
import { displayName } from "@/models/user/personName";
import { phrase, type Words } from "@/models/proposals/proposalWords";
import type { ProposalChange } from "../dto";
import type { ProposalKind } from "./proposalKind";

export type ProfileUpdateArgs = { personId: string; changes: { field: string; value: string }[] };

type SystemKey =
  | "firstName"
  | "lastName"
  | "hireDate"
  | "probationEnd"
  | "contractEnd"
  | "dateOfBirth"
  | "preferredName"
  | "pronouns"
  | "gender";

/**
 * The system fields a profile edit writes as plain values. The email is left out: it is what the person logs in with,
 * so it is changed on the profile itself, never from a card. References other than the manager are assignments, not profile edits.
 */
const SYSTEM: Record<string, SystemKey> = {
  "sys:first_name": "firstName",
  "sys:last_name": "lastName",
  "sys:hire_date": "hireDate",
  "sys:probation_end": "probationEnd",
  "sys:contract_end": "contractEnd",
  "sys:date_of_birth": "dateOfBirth",
  "sys:preferred_name": "preferredName",
  "sys:pronouns": "pronouns",
  "sys:gender": "gender",
};

const MANAGER = "sys:manager";

/** Custom types whose value is one string, number or yes/no — what a `{field, value}` pair can say. */
const SCALAR = new Set<AttributeType>([
  AttributeType.TEXT,
  AttributeType.LONG_TEXT,
  AttributeType.SELECT,
  AttributeType.CHECKBOX,
  AttributeType.NUMBER,
  AttributeType.DATE,
  AttributeType.EMAIL,
  AttributeType.URL,
  AttributeType.PHONE,
  AttributeType.COUNTRY,
  AttributeType.LANGUAGE,
  AttributeType.TIMEZONE,
  AttributeType.CURRENCY,
]);

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** A stored value as the card writes it: a date and yes/no in the reader's language, anything else as data. */
const shown = (value: unknown): Words => {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return ISO_DATE.test(value) ? phrase("value.date", { date: { date: value } }) : value;
  if (typeof value === "number") return String(value);
  if (typeof value === "boolean") return phrase("value.yesNo", { value: value ? "yes" : "no" });
  if (typeof value === "object") {
    const v = value as { label?: unknown; name?: unknown };
    if (typeof v.label === "string") return v.label;
    if (typeof v.name === "string") return v.name;
  }
  return JSON.stringify(value);
};

const current = (user: User, field: string): unknown => {
  if (field === MANAGER) return user.manager?.id ?? null;
  const key = SYSTEM[field];
  return key ? (user[key] ?? null) : (user.custom?.[field] ?? null);
};

/** What the API stores for a custom value given as text: an empty one clears it. */
const customValue = (type: AttributeType, value: string): unknown => {
  if (value === "") return null;
  if (type === AttributeType.NUMBER) return Number(value);
  if (type === AttributeType.CHECKBOX) return value === "true";
  return value;
};

/** Why a value given as text cannot be read as this field's kind; null when it can. An empty one clears the field. */
const unreadable = (type: AttributeType, value: string): string | null => {
  if (value === "") return null;
  if (type === AttributeType.NUMBER) return /^-?\d+(\.\d+)?$/.test(value) ? null : "a number";
  if (type === AttributeType.CHECKBOX) return value === "true" || value === "false" ? null : "true or false";
  if (type === AttributeType.DATE) return ISO_DATE.test(value) && !Number.isNaN(Date.parse(value)) ? null : "a date as YYYY-MM-DD";
  return null;
};

type Planned = { field: string; row: ProposalChange; before: unknown } | { blocked: string };

const plan = async (user: User, fields: FieldDTO[], field: string, value: string): Promise<Planned> => {
  const def = fields.find((f) => f.id === field);
  if (!def || def.level === "NONE") return { blocked: `There is no field "${field}" you may see.` };
  const managed = field === MANAGER || field in SYSTEM || (field.startsWith("attr:") && SCALAR.has(def.type));
  if (!managed) return { blocked: `${def.label} cannot be changed from here.` };
  if (user.fieldAccess?.[field] === "ASK") {
    return { blocked: `A change of ${def.label} needs approval: they make it themselves, on their profile under Personal info.` };
  }
  if (user.fieldAccess?.[field] !== "EDIT") return { blocked: `You may not change ${def.label} for this person.` };
  const wanted = field.startsWith("attr:") ? unreadable(def.type, value) : null;
  if (wanted) return { blocked: `${def.label} takes ${wanted}, not "${value}".` };
  const before = current(user, field);
  let to: Words = shown(value);
  let from = shown(before);
  if (field === MANAGER) {
    from = user.manager?.name ?? "";
    to = value === "" ? "" : displayName(await hrisApiUsersService.getUser(value));
  } else if (def.type === AttributeType.SELECT && field.startsWith("attr:")) {
    const option = def.options?.find((o) => o.id === value);
    to = option ? (option.label ?? option.value) : value;
  } else if (def.type === AttributeType.CHECKBOX) {
    to = value === "" ? "" : phrase("value.yesNo", { value: value === "true" ? "yes" : "no" });
  }
  return { field, before, row: { name: def.label, from, to } };
};

const payloadOf = (changes: ProfileUpdateArgs["changes"], fields: FieldDTO[]): PatchUserPayload => {
  const patch: ProfilePatch = {};
  const attributes: Record<string, unknown> = {};
  for (const { field, value } of changes) {
    const key = SYSTEM[field];
    // An empty text clears a name; a date or a person takes a null.
    if (key === "contractEnd" || key === "probationEnd" || key === "dateOfBirth") patch[key] = value || null;
    else if (key) patch[key] = value;
    else if (field === MANAGER) patch.managerId = value || null;
    else {
      const type = fields.find((f) => f.id === field)?.type ?? AttributeType.TEXT;
      attributes[attributeIdOf(field)!] = customValue(type, value);
    }
  }
  return toPatchPayload({ ...patch, attributes });
};

/** One person's fields, in one save through the profile's own `PATCH /users/{id}`. */
export const profileUpdateKind: ProposalKind<ProfileUpdateArgs> = {
  operation: "propose_profile_update",
  preview: async ({ personId, changes }) => {
    const [user, fields] = await Promise.all([hrisApiUsersService.getUser(personId), hrisApiUsersService.getFields()]);
    const planned = await Promise.all(changes.map((c) => plan(user, fields, c.field, c.value)));
    const blocked = planned.flatMap((p) => ("blocked" in p ? [p.blocked] : []));
    const rows = planned.flatMap((p) => ("row" in p ? [p] : []));
    return {
      title: phrase("title.profileUpdate", { name: displayName(user) }),
      changes: rows.map((r) => r.row),
      ...(blocked.length > 0 ? { blocked: blocked.join(" ") } : {}),
      fingerprint: JSON.stringify(rows.map((r) => [r.field, r.before])),
    };
  },
  apply: async ({ personId, changes }) =>
    hrisApiUsersService.patchUser(personId, payloadOf(changes, await hrisApiUsersService.getFields())),
  // The profile edits field by field in place, so Edit opens it rather than a form filled with the draft.
  edit: async ({ personId }) => ({ kind: "profile", personId }),
};
