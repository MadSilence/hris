import { AttributeType } from "@/models/attribute/AttributeType";

// Uniqueness is enforced on `user_attribute_values.string_value` (app check + the partial unique index
// `ux_uav_unique_string`), so only types stored as a string can be unique. In step with the backend's
// AttributeUniqueness.SUPPORTED, which refuses the flag anywhere else.
export const ATTRIBUTE_TYPES_UNIQUE = new Set<AttributeType>([
  AttributeType.URL,
  AttributeType.EMAIL,
  AttributeType.TEXT,
  AttributeType.PHONE,
  AttributeType.NUMBER,
]);

export const ATTRIBUTE_TYPES_WITH_OPTIONS = new Set<AttributeType>([
  AttributeType.SELECT,
  AttributeType.MULTI_SELECT,
]);

// String-backed types that carry length + pattern constraints (mirrors the TEXT/EMAIL/URL/PHONE
// branch of the server-side `UserAttributeValueWriter.validateScalar`).
export const ATTRIBUTE_TYPES_TEXT_CONSTRAINED = new Set<AttributeType>([
  AttributeType.TEXT,
  AttributeType.EMAIL,
  AttributeType.URL,
  AttributeType.PHONE,
]);

export const isUniqueType = (t: AttributeType) => ATTRIBUTE_TYPES_UNIQUE.has(t);
export const isOptionsType = (t: AttributeType) => ATTRIBUTE_TYPES_WITH_OPTIONS.has(t);
export const isTextConstrainedType = (t: AttributeType) => ATTRIBUTE_TYPES_TEXT_CONSTRAINED.has(t);

/**
 * Types whose editor offers a `defaultValue`. The profile prefills empty fields from it, so the two
 * sides have to agree — an option-backed type has no unambiguous string default (the value stored
 * is an option id), which is why SELECT/MULTI_SELECT are absent.
 */
export const hasDefaultValueSupport = (t: AttributeType) =>
  t === AttributeType.NUMBER || t === AttributeType.DATE || isTextConstrainedType(t);
