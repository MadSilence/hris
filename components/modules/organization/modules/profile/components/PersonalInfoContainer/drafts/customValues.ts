import { attributeIdOf, attributeKey, choicesToIds } from "@/models/attribute";
import type { Attribute } from "@/models/attribute/Attribute";
import { isEmptyValue } from "@/models/attribute/attributeValue";

/**
 * Has this value changed? Multi-value fields are **sets, not sequences**: the order the options were ticked in is
 * not part of the value, so reordering a multi-select must not arm Save.
 */
export const sameValue = (a: unknown, b: unknown): boolean => {
  if (Array.isArray(a) || Array.isArray(b)) {
    const norm = (v: unknown) =>
      (Array.isArray(v) ? v : [v]).map((x) => JSON.stringify(x)).sort();
    const aa = norm(a);
    const bb = norm(b);
    return aa.length === bb.length && aa.every((v, i) => v === bb[i]);
  }
  // An emptied field and one that was never filled are the same nothing.
  if (isEmptyValue(a) && isEmptyValue(b)) return true;
  return JSON.stringify(a) === JSON.stringify(b);
};

/**
 * The custom values by attribute id. An option arrives as `{ id, label }` and the form works in ids, so the pair is
 * unwrapped here, once, at the boundary: the select editor can match its items, the dirty check compares like with
 * like, and Save sends what the API takes.
 */
export const customValuesOf = (custom: Record<string, unknown> | null | undefined, attributes: Attribute[]): Record<string, unknown> => {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(custom ?? {})) {
    const id = attributeIdOf(key);
    if (id) out[id] = value;
  }
  for (const attribute of attributes) {
    if (attribute.id in out) out[attribute.id] = choicesToIds(attribute.type, out[attribute.id]);
  }
  return out;
};

/** The refusals of a save that name a company field, by attribute id. */
export const refusedAttributes = (fieldErrors: Record<string, string> | undefined, attributes: Attribute[]): Record<string, string> =>
  Object.fromEntries(attributes.flatMap(({ id }) => {
    const message = fieldErrors?.[`attributes.${id}`];
    return message ? [[id, message]] : [];
  }));

/** The row a custom field is drawn under. */
export const attrRowId = (attributeId: string) => attributeKey(attributeId);
