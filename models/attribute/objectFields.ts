import { AttributeType } from "@/models/attribute/AttributeType";

/** What a field inside a group of fields can be. */
export const OBJECT_SUBFIELD_TYPES: AttributeType[] = [
  AttributeType.TEXT,
  AttributeType.LONG_TEXT,
  AttributeType.NUMBER,
  AttributeType.DATE,
  AttributeType.SELECT,
  AttributeType.CHECKBOX,
  AttributeType.EMAIL,
  AttributeType.PHONE,
  AttributeType.URL,
  AttributeType.COUNTRY,
  AttributeType.LANGUAGE,
];

/** Catalogue key (namespace `organization`) naming a preset sub-field; user-defined sub-fields have none. */
export type ObjectPresetLabelKey =
  | "objectFields.line1"
  | "objectFields.line2"
  | "objectFields.city"
  | "objectFields.region"
  | "objectFields.postalCode"
  | "objectFields.country"
  | "objectFields.amount"
  | "objectFields.currency";

export type ObjectFieldDef = {
  key: string;
  /** What the company typed for a user-defined sub-field; for a preset it is only the key — show `labelKey`. */
  label: string;
  /** Set on the ADDRESS/MONEY presets: their label is product text, translated where it renders. */
  labelKey?: ObjectPresetLabelKey;
  /** Sub-field render type. A company's own are of OBJECT_SUBFIELD_TYPES;
   *  the ADDRESS/MONEY presets also use COUNTRY/CURRENCY (managed pickers). */
  type: AttributeType;
  sortOrder: number;
  required?: boolean;
  /** Made by noddo: keeps its name and type. */
  builtIn?: boolean;
  /** SELECT: the words to choose from; the word itself is stored. */
  options?: string[];
  /** SELECT: "Other" stands after the options and keeps whatever the person writes. */
  ownWords?: boolean;
};

/** One record of an object value = a map of sub-field key → value. */
export type ObjectRecord = Record<string, unknown>;

// ── Presets (fixed single-record composites on top of the object storage) ──────────

export const ADDRESS_FIELDS: ObjectFieldDef[] = [
  { key: "line1", label: "line1", labelKey: "objectFields.line1", type: AttributeType.TEXT, sortOrder: 0 },
  { key: "line2", label: "line2", labelKey: "objectFields.line2", type: AttributeType.TEXT, sortOrder: 1 },
  { key: "city", label: "city", labelKey: "objectFields.city", type: AttributeType.TEXT, sortOrder: 2 },
  { key: "region", label: "region", labelKey: "objectFields.region", type: AttributeType.TEXT, sortOrder: 3 },
  { key: "postalCode", label: "postalCode", labelKey: "objectFields.postalCode", type: AttributeType.TEXT, sortOrder: 4 },
  { key: "country", label: "country", labelKey: "objectFields.country", type: AttributeType.COUNTRY, sortOrder: 5 },
];

export const MONEY_FIELDS: ObjectFieldDef[] = [
  { key: "amount", label: "amount", labelKey: "objectFields.amount", type: AttributeType.NUMBER, sortOrder: 0 },
  { key: "currency", label: "currency", labelKey: "objectFields.currency", type: AttributeType.CURRENCY, sortOrder: 1 },
];

/** OBJECT + its single-record presets all use the object-row storage (value = array of records). */
export function isObjectLike(type: AttributeType): boolean {
  return type === AttributeType.OBJECT || type === AttributeType.ADDRESS || type === AttributeType.MONEY;
}

/** ADDRESS/MONEY render as a single record (no add/remove), unlike the repeatable OBJECT. */
export function isSingleRecordObject(type: AttributeType): boolean {
  return type === AttributeType.ADDRESS || type === AttributeType.MONEY;
}

/** Sub-field schema for any object-like type: presets are fixed, OBJECT parses its stored template. */
export function getObjectSchema(type: AttributeType, objectFieldsJson?: string | null): ObjectFieldDef[] {
  if (type === AttributeType.ADDRESS) return ADDRESS_FIELDS;
  if (type === AttributeType.MONEY) return MONEY_FIELDS;
  if (type === AttributeType.OBJECT) return parseObjectFields(objectFieldsJson);
  return [];
}

/** Parse the raw `attributes.object_fields` JSON string (from the backend) into a typed schema. */
export function parseObjectFields(json: string | null | undefined): ObjectFieldDef[] {
  if (!json) return [];
  try {
    const arr = JSON.parse(json);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((f) => f && typeof f.key === "string")
      .map((f, i): ObjectFieldDef => ({
        key: String(f.key),
        label: typeof f.label === "string" && f.label.trim() ? f.label : String(f.key),
        type: OBJECT_SUBFIELD_TYPES.includes(f.type) ? f.type : AttributeType.TEXT,
        sortOrder: typeof f.sortOrder === "number" ? f.sortOrder : i,
        ...(f.required === true && { required: true }),
        ...(f.builtIn === true && { builtIn: true }),
        ...(Array.isArray(f.options) && { options: f.options.map(String) }),
        ...(f.ownWords === true && { ownWords: true }),
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch {
    return [];
  }
}

/** Serialize the schema back to the JSON string the backend stores. */
export function serializeObjectFields(fields: ObjectFieldDef[]): string {
  return JSON.stringify(
    fields.map((f, i) => ({
      key: f.key,
      label: f.label.trim(),
      type: f.type,
      sortOrder: i,
      ...(f.required && { required: true }),
      ...(f.builtIn && { builtIn: true }),
      ...(f.type === AttributeType.SELECT && { options: (f.options ?? []).map((o) => o.trim()).filter(Boolean) }),
    })),
  );
}

/** Derive a stable, unique sub-field key from a label. */
export function keyFromLabel(label: string, existingKeys: string[]): string {
  const base =
    label
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "field";
  let key = base;
  let n = 1;
  while (existingKeys.includes(key)) key = `${base}_${++n}`;
  return key;
}
