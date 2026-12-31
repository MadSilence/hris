import {
  buildAudienceFields,
  fieldsByUse,
  isListOperator,
  isValuelessOperator,
  isNegativeOperator,
  operatorsForField,
} from "./fieldCatalog";
import type { FieldDTO } from "@/models/user/fields";
import { AttributeType } from "@/models/attribute";

const field = (over: Partial<FieldDTO>): FieldDTO => ({
  id: "attr:1",
  key: "custom",
  label: "Custom",
  type: AttributeType.TEXT,
  isSystem: false,
  level: "READ",
  viewScopes: ["COMPANY"],
  ...over,
});

/** The operators as the server sends them with a company's own field. */
const SERVER = {
  TEXT: ["eq", "neq", "contains", "starts_with", "in", "not_in", "is_empty", "is_not_empty"],
  NUMBER: ["eq", "neq", "gt", "gte", "lt", "lte", "between", "in", "not_in", "is_empty", "is_not_empty"],
  DATE: ["eq", "neq", "before", "after", "between", "in", "not_in", "is_empty", "is_not_empty"],
  SELECT: ["eq", "neq", "in", "not_in", "is_empty", "is_not_empty"],
  MULTI_SELECT: ["has_any", "not_has_any", "has_all", "is_empty", "is_not_empty"],
};

/** A system REFERENCE field as the backend registry now describes it. */
const reference = (over: Partial<FieldDTO>): FieldDTO =>
  field({
    isSystem: true,
    type: AttributeType.REFERENCE,
    cardinality: "ONE",
    group: "Organization",
    ...over,
  });

describe("operatorsForField", () => {
  it("gives custom NUMBER attributes numeric comparison + range operators", () => {
    expect(operatorsForField(field({ type: AttributeType.NUMBER, operators: SERVER.NUMBER }))).toEqual([
      "eq",
      "neq",
      "gt",
      "gte",
      "lt",
      "lte",
      "between",
      "is_empty",
      "is_not_empty",
    ]);
  });

  it("gives custom DATE attributes eq + range operators", () => {
    expect(operatorsForField(field({ type: AttributeType.DATE, operators: SERVER.DATE }))).toEqual([
      "eq",
      "neq",
      "before",
      "after",
      "between",
      "is_empty",
      "is_not_empty",
    ]);
  });

  it("keeps text custom attributes on equality/text operators", () => {
    expect(operatorsForField(field({ type: AttributeType.TEXT, operators: SERVER.TEXT }))).toEqual([
      "eq",
      "neq",
      "contains",
      "starts_with",
      "in",
      "not_in",
      "is_empty",
      "is_not_empty",
    ]);
  });

  it("lets multi-select custom attributes be matched or excluded by set", () => {
    expect(operatorsForField(field({ type: AttributeType.MULTI_SELECT, operators: SERVER.MULTI_SELECT })))
      .toEqual(["has_any", "not_has_any", "is_empty", "is_not_empty"]);
  });

  it("gives system date fields eq + range operators", () => {
    expect(operatorsForField(field({ isSystem: true, type: AttributeType.DATE }))).toEqual([
      "eq",
      "neq",
      "before",
      "after",
      "between",
      "is_empty",
      "is_not_empty",
    ]);
  });

  it("gives single-valued references id-matching operators", () => {
    expect(
      operatorsForField(reference({ id: "sys:office", valueSource: "offices" })),
    ).toEqual(["eq", "neq", "in", "not_in", "is_empty", "is_not_empty"]);
  });

  it("gives multi-valued references set operators", () => {
    expect(
      operatorsForField(
        reference({ id: "sys:team", valueSource: "teams", cardinality: "MANY" }),
      ),
    ).toEqual(["eq", "in", "has_any", "not_has_any", "is_empty", "is_not_empty"]);
  });

  it("offers including sub-units on the units that nest, and only there", () => {
    expect(operatorsForField(reference({ id: "sys:department", valueSource: "departments" }))).toEqual([
      "eq",
      "neq",
      "in",
      "not_in",
      "in_subtree",
      "is_empty",
      "is_not_empty",
    ]);
    expect(operatorsForField(reference({ id: "sys:office", valueSource: "offices" }))).not.toContain("in_subtree");
    expect(
      operatorsForField(reference({ id: "sys:calendar", valueSource: "calendars", cardinality: "MANY" })),
    ).not.toContain("in_subtree");
  });

  it("leaves sub-units out where the consumer cannot read them", () => {
    expect(
      operatorsForField(reference({ id: "sys:department", valueSource: "departments" }), { subUnits: false }),
    ).not.toContain("in_subtree");
  });

  it("offers a manager alone or with everybody under them, one person at a time", () => {
    const manager = reference({ id: "sys:manager", valueSource: "people" });
    expect(operatorsForField(manager)).toEqual(["eq", "neq", "in_subtree", "is_empty", "is_not_empty"]);
    expect(operatorsForField(manager, { subUnits: false })).not.toContain("in_subtree");
  });

  // Pin parity with the engine rather than the individual lists.
  it("offers a negation for every field kind that has one server-side", () => {
    expect(operatorsForField(field({ type: AttributeType.SELECT, operators: SERVER.SELECT }))).toContain("not_in");
    expect(operatorsForField(field({ isSystem: true, type: AttributeType.SELECT })))
      .toContain("not_in");

    const references: FieldDTO[] = [
      reference({ id: "sys:department", valueSource: "departments" }),
      reference({ id: "sys:team", valueSource: "teams", cardinality: "MANY" }),
      reference({ id: "sys:calendar", valueSource: "calendars", cardinality: "MANY" }),
      reference({ id: "sys:office", valueSource: "offices" }),
      reference({ id: "sys:legal_entity", valueSource: "legalEntities" }),
      reference({ id: "sys:job", valueSource: "jobs" }),
    ];

    for (const ref of references) {
      expect(
        operatorsForField(ref).some(
          (op) => op === "neq" || op === "not_in" || op === "not_has_any",
        ),
      ).toBe(true);
    }
  });
});

describe("the empty checks", () => {
  it("are offered on a field a person may leave blank", () => {
    expect(operatorsForField(reference({ id: "sys:manager", valueSource: "people" }))).toContain("is_empty");
  });

  it("are not offered on a field every person has, nor on the two-step state", () => {
    for (const id of ["sys:first_name", "sys:email", "sys:status", "sys:two_step"]) {
      expect(operatorsForField(field({ id, isSystem: true }))).not.toContain("is_empty");
    }
  });

  it("take no value", () => {
    expect(isValuelessOperator("is_not_empty")).toBe(true);
    expect(isValuelessOperator("eq")).toBe(false);
  });
});

describe("the field menu's order", () => {
  it("puts the usual fields first in their own order, then the rest A–Z", () => {
    const f = (key: string, label: string) => ({ key, label });
    const { mostUsed, rest } = fieldsByUse([
      f("sys:office", "Office"),
      f("attr:1", "Shirt size"),
      f("sys:department", "Department"),
      f("sys:email", "Email"),
    ]);
    expect(mostUsed.map((x) => x.label)).toEqual(["Department", "Office"]);
    expect(rest.map((x) => x.label)).toEqual(["Email", "Shirt size"]);
  });
});

describe("isNegativeOperator", () => {
  it("marks exactly the operators that exclude", () => {
    expect(isNegativeOperator("neq")).toBe(true);
    expect(isNegativeOperator("not_in")).toBe(true);
    expect(isNegativeOperator("not_has_any")).toBe(true);

    // Only these get the "include people with no value" choice in the UI.
    expect(isNegativeOperator("eq")).toBe(false);
    expect(isNegativeOperator("in")).toBe(false);
    expect(isNegativeOperator("has_any")).toBe(false);
    expect(isNegativeOperator("between")).toBe(false);
    expect(isNegativeOperator("in_subtree")).toBe(false);
  });
});

describe("isListOperator", () => {
  it("takes a list for the set operators and including sub-units", () => {
    for (const op of ["in", "has_any", "not_in", "not_has_any", "in_subtree"] as const) {
      expect(isListOperator(op)).toBe(true);
    }
    expect(isListOperator("eq")).toBe(false);
    expect(isListOperator(null)).toBe(false);
  });
});

describe("buildAudienceFields", () => {
  it("builds every field from the server catalogue", () => {
    const result = buildAudienceFields([
      reference({ id: "sys:office", label: "Office", valueSource: "offices" }),
      field({ id: "attr:visible", label: "Visible" }),
    ]);

    expect(result.map((f) => f.key)).toEqual(["sys:office", "attr:visible"]);
  });

  it("leaves out a field that takes no comparison, and one with no control to pick its value", () => {
    const result = buildAudienceFields([
      field({ id: "attr:long", type: AttributeType.LONG_TEXT, operators: ["is_empty", "is_not_empty"] }),
      field({ id: "attr:money", type: AttributeType.MONEY, operators: ["is_empty", "is_not_empty"] }),
      field({ id: "attr:yes", type: AttributeType.CHECKBOX, operators: SERVER.SELECT }),
      field({ id: "attr:mentor", type: AttributeType.PERSON, operators: SERVER.SELECT }),
      field({ id: "attr:shirt", type: AttributeType.SELECT, operators: SERVER.SELECT }),
    ]);

    expect(result.map((f) => f.key)).toEqual(["attr:shirt"]);
  });

  it("returns nothing when the catalogue is empty", () => {
    expect(buildAudienceFields([])).toEqual([]);
  });

  it("marks references as Org and points them at their catalogue", () => {
    const [office] = buildAudienceFields([
      reference({ id: "sys:office", label: "Office", valueSource: "offices" }),
    ]);

    expect(office.group).toBe("Org");
    expect(office.valueSource).toBe("offices");
  });

  it("drops custom attributes the caller cannot view at company scope", () => {
    const result = buildAudienceFields([
      field({ id: "attr:selfonly", label: "Self only", viewScopes: ["SELF"] }),
      field({ id: "attr:hidden", label: "Hidden", viewScopes: [] }),
      field({ id: "attr:visible", label: "Visible", viewScopes: ["COMPANY"] }),
    ]);

    const keys = result.map((f) => f.key);
    expect(keys).toContain("attr:visible");
    expect(keys).not.toContain("attr:hidden");
    // SELF-only fields aren't filterable (filtering is company-wide).
    expect(keys).not.toContain("attr:selfonly");
  });

  it("keeps system fields regardless of the caller's own level", () => {
    const result = buildAudienceFields([
      field({ id: "sys:first_name", key: "first_name", label: "First name", isSystem: true, level: "NONE" }),
    ]);

    expect(result.map((f) => f.key)).toContain("sys:first_name");
  });

  it("drops a reference when the caller cannot read its catalogue", () => {
    const fields = [
      reference({ id: "sys:office", label: "Office", valueSource: "offices" }),
      reference({ id: "sys:job", label: "Job", valueSource: "jobs" }),
    ];

    const keys = buildAudienceFields(fields, (resource) => resource !== "JOBS.TITLE")
      .map((f) => f.key);

    expect(keys).toContain("sys:office");
    expect(keys).not.toContain("sys:job");
  });
});

describe("value pickers for custom attributes", () => {
  const sourceOf = (over: Partial<FieldDTO>) => buildAudienceFields([field(over)])[0]?.valueSource;

  it.each([
    AttributeType.COUNTRY,
    AttributeType.LANGUAGE,
    AttributeType.TIMEZONE,
    AttributeType.CURRENCY,
  ])("picks a %s from its managed catalogue instead of a text box", (type) => {
    expect(sourceOf({ type })).toBe("catalog");
    expect(operatorsForField(field({ type, operators: SERVER.SELECT }))).toEqual(["eq", "neq", "in", "not_in", "is_empty", "is_not_empty"]);
  });

  // The backend matches an option by its id, so a SELECT with no options yet must not fall back to a text box.
  it("keeps a select on its option list even before it has options", () => {
    expect(sourceOf({ type: AttributeType.SELECT, options: [] })).toBe("attributeOptions");
    expect(sourceOf({ type: AttributeType.MULTI_SELECT, options: null })).toBe("attributeOptions");
  });

  it("gives custom numbers and dates their own inputs", () => {
    expect(sourceOf({ type: AttributeType.NUMBER })).toBe("number");
    expect(sourceOf({ type: AttributeType.DATE })).toBe("date");
  });

  it("leaves plain text as text", () => {
    expect(sourceOf({ type: AttributeType.TEXT })).toBe("freeText");
    expect(sourceOf({ type: AttributeType.PHONE })).toBe("freeText");
  });
});
