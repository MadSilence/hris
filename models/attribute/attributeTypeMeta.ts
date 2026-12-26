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

export const isUniqueType = (t: AttributeType) => ATTRIBUTE_TYPES_UNIQUE.has(t);
