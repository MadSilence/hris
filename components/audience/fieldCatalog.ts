import { isReadCompanyWide, isReferenceField, type FieldDTO, type FilterDTO, type ReferenceValueSource } from "@/models/user/fields";
import type { ResourceCode } from "@/models/access";
import { AttributeType } from "@/models/attribute/AttributeType";
import { isManagedCatalogType } from "@/models/attribute/managedCatalogs";
import type { AccessTranslator } from "@/components/audience/accessTranslator";
import { compareNames } from "@/lib/compareNames";

export type AudienceOperator = FilterDTO["op"];

// How the value picker sources its options.
export type AudienceValueSource =
  | "freeText"
  | "number"
  | "date"
  | "boolean"
  | "attributeOptions"
  // A managed catalogue (countries, languages, time zones, currencies). Stored and filtered as text; only
  // picked rather than typed.
  | "catalog"
  | ReferenceValueSource;

export type AudienceFieldGroup = "Org" | "System" | "Custom";

export type AudienceFieldOptions = {
  /**
   * Offer "including sub-units" on departments, and "is under" on a manager — on unless the consumer cannot read it. A report filters a
   * past date against the units as they stood, so it has no tree to walk.
   */
  subUnits?: boolean;
};

export type AudienceField = {
  key: string;
  label: string;
  operators: AudienceOperator[];
  valueSource: AudienceValueSource;
  group: AudienceFieldGroup;
};

/** Operators that exclude rather than select — they get the "include people with no value" choice. */
const NEGATIVE_OPERATORS: ReadonlySet<AudienceOperator> = new Set<AudienceOperator>([
  "neq",
  "not_in",
  "not_has_any",
]);

export const isNegativeOperator = (op: AudienceOperator): boolean => NEGATIVE_OPERATORS.has(op);

/** Operators whose operand is a list of values rather than one. */
const LIST_OPERATORS: ReadonlySet<AudienceOperator> = new Set<AudienceOperator>([
  "in",
  "has_any",
  "not_in",
  "not_has_any",
  "in_subtree",
]);

export const isListOperator = (op: AudienceOperator | null): boolean => op !== null && LIST_OPERATORS.has(op);

/** Operators that ask a question of their own and take no value: "Manager is empty". */
const VALUELESS_OPERATORS: ReadonlySet<AudienceOperator> = new Set<AudienceOperator>(["is_empty", "is_not_empty"]);

export const isValuelessOperator = (op: AudienceOperator | null): boolean => op !== null && VALUELESS_OPERATORS.has(op);

/** Fields every person has, so "is empty" would always be no one; and the two-step state, which is never blank. */
const NEVER_EMPTY: ReadonlySet<string> = new Set([
  "sys:first_name",
  "sys:last_name",
  "sys:email",
  "sys:status",
  "sys:created_at",
  "sys:updated_at",
  "sys:person",
  "sys:two_step",
]);

/** The fields the People filter offers first, in this order, before all the others A–Z. */
export const MOST_USED_FIELDS: readonly string[] = ["sys:department", "sys:team", "sys:manager", "sys:status", "sys:office"];

/** A field list split as the field menu shows it: the usual fields first in their own order, then the rest A–Z. */
export const fieldsByUse = <T extends { key: string; label: string }>(fields: T[]): { mostUsed: T[]; rest: T[] } => {
  const mostUsed = MOST_USED_FIELDS.flatMap((key) => fields.filter((f) => f.key === key));
  const rest = fields.filter((f) => !MOST_USED_FIELDS.includes(f.key)).sort((a, b) => compareNames(a.label, b.label));
  return { mostUsed, rest };
};

/** The references whose units nest, so "including sub-units" means something. */
const NESTED_SOURCES: ReadonlySet<string> = new Set(["departments"]);

// Operators allowed for a catalogue field, aligned 1:1 with what the backend segment engine
// (UserRepositoryImpl.appendAttrPredicate / appendSegmentPredicates) actually resolves.
export function operatorsForField(field: FieldDTO, options: AudienceFieldOptions = {}): AudienceOperator[] {
  const ops = valueOperatorsForField(field, options);
  return NEVER_EMPTY.has(field.id) ? ops : [...ops, "is_empty", "is_not_empty"];
}

function valueOperatorsForField(field: FieldDTO, options: AudienceFieldOptions): AudienceOperator[] {
  // References: FK columns — eq, neq, in, not_in; membership tables — all six including has_any.
  // Offered by cardinality: `has_any` on a single-valued field would only be a second name for `in`.
  if (isReferenceField(field)) {
    // No multi people-picker, so a manager's operators take one person, "in_subtree" in its list of one.
    if (field.valueSource === "people") return options.subUnits !== false ? ["eq", "neq", "in_subtree"] : ["eq", "neq"];

    const ops: AudienceOperator[] =
      field.cardinality === "MANY"
        ? ["eq", "in", "has_any", "not_has_any"]
        : ["eq", "neq", "in", "not_in"];
    return options.subUnits !== false && NESTED_SOURCES.has(field.valueSource ?? "")
      ? [...ops, "in_subtree"]
      : ops;
  }

  if (!field.isSystem) {
    switch (field.type) {
      case "NUMBER":
        return ["eq", "neq", "gt", "gte", "lt", "lte", "between"];
      case "DATE":
        return ["eq", "neq", "before", "after", "between"];
      case "SELECT":
        return ["eq", "neq", "in", "not_in"];
      case "MULTI_SELECT":
        return ["has_any", "not_has_any"];
      // Picked from a catalogue, so "contains" / "starts with" make no sense.
      case "COUNTRY":
      case "LANGUAGE":
      case "TIMEZONE":
      case "CURRENCY":
        return ["eq", "neq", "in", "not_in"];
      default:
        return ["eq", "neq", "contains", "starts_with", "in", "not_in"];
    }
  }

  switch (field.type) {
    case "DATE":
      return ["eq", "neq", "before", "after", "between"];
    case "SELECT":
      return ["eq", "neq", "in", "not_in"];
    case "MULTI_SELECT":
      return ["has_any", "not_has_any"];
    default:
      return ["eq", "neq", "contains", "starts_with", "in", "not_in"];
  }
}

// Operator labels live in `access` → `audience.operators.<op>`; `in` (single value is one of) and `has_any`
// (multi-valued, has at least one of) are worded differently on purpose. Takes the caller's translator so a
// sentence built outside a component can use it.
/** The words of an operator on this field: "including sub-units" is said of people as "is or is under". */
export const operatorWordKey = (op: AudienceOperator, field: string) =>
  op === "in_subtree" && field === "sys:manager" ? ("under_person" as const) : op;

/** The one person a condition on people names, wherever its operator keeps them. */
export const personOf = (operand: { value?: string | null; values?: string[] | null }): string =>
  operand.value || operand.values?.[0] || "";

export const personOperand = (op: AudienceOperator, id: string) => (isListOperator(op) ? { values: id ? [id] : [] } : { value: id });

export const operatorLabel = (t: AccessTranslator, op: AudienceOperator): string => t(`audience.operators.${op}`);

// Custom CHECKBOX/PERSON attributes have no meaningful segment predicate yet, so they are
// dropped from the builder rather than offered as a filter that returns nothing.
function isFilterableField(field: FieldDTO): boolean {
  if (isReferenceField(field)) return true;
  // A custom PERSON attribute has no people-picker of its own; the filter would need a raw UUID.
  if (field.type === "PERSON" || field.type === "DOCUMENT") return false;
  if (field.isSystem) return true;
  // LONG_TEXT lives in multiline_value and OBJECT is a repeatable record set — neither is read by the
  // segment engine's attr filter, so they're not filterable.
  return (
    field.type !== "CHECKBOX" &&
    field.type !== "LONG_TEXT" &&
    field.type !== "OBJECT" &&
    field.type !== "ADDRESS" &&
    field.type !== "MONEY"
  );
}

function valueSourceForField(field: FieldDTO): AudienceValueSource {
  if (isReferenceField(field)) return field.valueSource as ReferenceValueSource;

  if (!field.isSystem) {
    switch (field.type) {
      // Always the option list, even empty: the backend matches by option id and refuses anything else (SG00004).
      case AttributeType.SELECT:
      case AttributeType.MULTI_SELECT:
        return "attributeOptions";
      case AttributeType.NUMBER:
        return "number";
      case AttributeType.DATE:
        return "date";
      default:
        return isManagedCatalogType(field.type) ? "catalog" : "freeText";
    }
  }

  switch (field.type) {
    case "DATE":
      return "date";
    case "NUMBER":
      return "number";
    case "CHECKBOX":
      return "boolean";
    case "SELECT":
    case "MULTI_SELECT":
      return "attributeOptions";
    default:
      return "freeText";
  }
}

/**
 * Permission required to read the catalogue a reference points at. Distinct from field access: picking
 * "Office = Berlin" needs the office list, seeing someone's office needs the field. Both are required.
 */
export const REFERENCE_RESOURCE: Partial<Record<ReferenceValueSource, ResourceCode>> = {
  departments: "ORG.DEPARTMENT",
  teams: "ORG.TEAM",
  offices: "ORG.OFFICE",
  legalEntities: "ORG.LEGAL_ENTITY",
  calendars: "ORG.PUBLIC_HOLIDAY_CALENDAR",
  jobs: "JOBS.TITLE",
  levels: "JOBS.LEVEL",
  roles: "ROLES.ROLE",
  policies: "PEOPLE.TIME_OFF_POLICIES",
  people: "PEOPLE.PROFILE",
};

const groupOf = (field: FieldDTO): AudienceFieldGroup => {
  if (isReferenceField(field)) return "Org";
  return field.isSystem ? "System" : "Custom";
};

// The filterable field list for the audience builder, from the server catalogue.
// - Custom attributes the caller cannot view at COMPANY scope are dropped (backend rejects them with SG00001).
// - A reference is dropped unless `canViewResource` allows its catalogue. Without the predicate, nothing is gated.
export function buildAudienceFields(
  fields: FieldDTO[] | undefined,
  canViewResource?: (resource: ResourceCode) => boolean,
  options: AudienceFieldOptions = {},
): AudienceField[] {
  return (fields ?? [])
    .filter(isReadCompanyWide)
    .filter(isFilterableField)
    .filter((field) => {
      if (!canViewResource || !isReferenceField(field)) return true;
      const resource = REFERENCE_RESOURCE[field.valueSource as ReferenceValueSource];
      return !resource || canViewResource(resource);
    })
    .map((field) => ({
      key: field.id,
      label: field.label ?? field.key,
      operators: operatorsForField(field, options),
      valueSource: valueSourceForField(field),
      group: groupOf(field),
    }));
}
