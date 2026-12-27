import { AttributeType } from "@/models/attribute/AttributeType";

/**
 * Reading raw attribute values from the API. They always arrive as strings, so a CHECKBOX `false` is the truthy
 * string "false" — go through these parsers, never test the raw value.
 */

/** True/false for a CHECKBOX value, accepting every shape it is stored in ("true"/"false", 1/0). */
export function parseCheckboxValue(raw: unknown): boolean {
  if (typeof raw === "boolean") return raw;
  if (typeof raw === "number") return raw !== 0;
  if (typeof raw === "string") {
    const v = raw.trim().toLowerCase();
    return v === "true" || v === "1";
  }
  return false;
}

/** Nothing is written: no value, blank words or an empty list. */
export function isEmptyValue(raw: unknown): boolean {
  return (
    raw === null ||
    raw === undefined ||
    (typeof raw === "string" && raw.trim() === "") ||
    (Array.isArray(raw) && raw.length === 0)
  );
}

/**
 * A SELECT value: the option's id, and its text for reading. A MULTI_SELECT is a list of these.
 *
 * **The id is the identity** — what the API writes back and a filter matches on. The label is display only and
 * editable, so nothing resolves or falls back to it. `id` is null on a masked value.
 */
export type OptionValue = { id: string | null; label: string | null };

/** Narrows an option value. Anything else — a bare string, a number — is not one. */
export function parseOptionValue(raw: unknown): OptionValue | null {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const o = raw as Partial<OptionValue>;
    const hasId = typeof o.id === "string" || o.id === null;
    if (hasId && "label" in o) return { id: o.id ?? null, label: o.label ?? null };
  }
  return null;
}

/**
 * What to show for a SELECT value.
 *
 * An id with no label behind it renders as itself rather than as nothing: the value exists, and an
 * option deleted after it was written must not make it disappear silently.
 */
export function optionValueLabel(raw: unknown): string | null {
  const option = parseOptionValue(raw);
  if (option) return option.label ?? option.id;
  return raw == null ? null : String(raw);
}

/** What to send back, and what to compare against: the option's id. */
export function optionValueId(raw: unknown): string | null {
  const option = parseOptionValue(raw);
  if (option) return option.id;
  return typeof raw === "string" ? raw : null;
}

const OPTION_ID_PREFIX = "opt:";

/**
 * An option id without its wire prefix. The same option travels as `opt:<uuid>` (a value, the field catalogue) and as
 * `<uuid>` (the attribute definitions); the backend reads both, so compare them bare.
 */
export function bareOptionId(id: string): string {
  return id.startsWith(OPTION_ID_PREFIX) ? id.slice(OPTION_ID_PREFIX.length) : id;
}

/**
 * A choice as the editors and the API hold it: the bare option id, a list of them for a multi-select. It is read as
 * `{ id, label }`. A value of another type is returned as it is.
 */
export function choicesToIds(type: AttributeType, raw: unknown): unknown {
  const toId = (one: unknown): unknown => {
    const id = optionValueId(one) ?? one;
    return typeof id === "string" ? bareOptionId(id) : id;
  };
  if (raw == null) return raw;
  if (type === AttributeType.SELECT) return toId(raw);
  if (type === AttributeType.MULTI_SELECT) return (Array.isArray(raw) ? raw : [raw]).map(toId);
  return raw;
}

/** Do two option ids name the same option, whichever spelling each arrived in? */
export function sameOptionId(a: string | null | undefined, b: string | null | undefined): boolean {
  return a != null && b != null && bareOptionId(a) === bareOptionId(b);
}

/** A PERSON value resolved by the backend into a display shape. */
export type PersonValue = { id: string; name: string };

/** Narrows a PERSON value; unresolved ids (deleted user, legacy free text) come back as null. */
export function parsePersonValue(raw: unknown): PersonValue | null {
  if (raw && typeof raw === "object") {
    const o = raw as Partial<PersonValue>;
    if (typeof o.id === "string" && typeof o.name === "string") return { id: o.id, name: o.name };
  }
  return null;
}

/** A DOCUMENT value as it is read: the file, without what only its own row says. */
export type DocumentValue = { id: string; name: string; sizeBytes: number | null };

export function parseDocumentValue(raw: unknown): DocumentValue | null {
  if (raw && typeof raw === "object") {
    const o = raw as Partial<DocumentValue>;
    if (typeof o.id === "string" && typeof o.name === "string") {
      return { id: o.id, name: o.name, sizeBytes: typeof o.sizeBytes === "number" ? o.sizeBytes : null };
    }
  }
  return null;
}
