import { translatorFor } from "@/test/nextIntl";

import { buildEditableFields } from "./bulkEditFields";
import type { FieldDTO } from "@/models/user/fields";
import { AttributeType } from "@/models/attribute";
import type { ResourceCode } from "@/models/access";

const policyField = (level: FieldDTO["level"]): FieldDTO => ({
  id: "sys:policy",
  key: "policy_id",
  label: "Time off policies",
  type: AttributeType.REFERENCE,
  isSystem: true,
  level,
  viewScopes: ["COMPANY"],
  valueSource: "policies",
  cardinality: "MANY",
});

const systemField = (id: string, level: FieldDTO["level"]): FieldDTO => ({
  id, key: id, label: id, type: AttributeType.DATE, isSystem: true, level, viewScopes: ["COMPANY"],
});

const t = translatorFor("organization") as unknown as Parameters<typeof buildEditableFields>[3];
const tCommon = translatorFor("common") as unknown as Parameters<typeof buildEditableFields>[4];

const rights = (...held: ResourceCode[]) => (r: ResourceCode) => held.includes(r);

describe("buildEditableFields — employment dates", () => {
  it("offers the dates nothing hangs on, and not the last working day, which starts a person's leaving", () => {
    const held = ["sys:hire_date", "sys:probation_end", "sys:contract_end", "sys:termination_date"].map((id) => systemField(id, "EDIT"));
    const keys = buildEditableFields(held, rights("PEOPLE.PROFILE"), rights(), t, tCommon).map((f) => f.key);

    expect(keys).toEqual(expect.arrayContaining(["sys:hire_date", "sys:probation_end", "sys:contract_end"]));
    expect(keys).not.toContain("sys:termination_date");
  });

  it("offers only the fields this reader may edit, and the status only with the right to manage", () => {
    const fields = [systemField("sys:hire_date", "READ"), systemField("sys:contract_end", "EDIT")];
    const keys = (manage: boolean) =>
      buildEditableFields(fields, rights("PEOPLE.PROFILE"), manage ? rights("PEOPLE.PROFILE") : rights(), t, tCommon).map((f) => f.key);

    expect(keys(false)).toEqual(["sys:contract_end"]);
    expect(keys(true)).toContain("sys:status");
  });

  it("never clears what everybody has: the hire date and the employment type", () => {
    const held = ["sys:hire_date", "sys:employment_type", "sys:contract_end"].map((id) => systemField(id, "EDIT"));
    const operations = Object.fromEntries(
      buildEditableFields(held, rights("PEOPLE.PROFILE"), rights(), t, tCommon).map((f) => [f.key, f.operations]),
    );
    expect(operations).toMatchObject({
      "sys:hire_date": ["SET"], "sys:employment_type": ["SET"], "sys:contract_end": ["SET", "CLEAR"],
    });
  });

  it("lets a field of several values be cleared, not set to one of them", () => {
    const money = { ...systemField("attr:bonus", "EDIT"), isSystem: false, type: AttributeType.MONEY };
    const [bonus] = buildEditableFields([money], rights(), rights(), t, tCommon);
    expect(bonus.operations).toEqual(["CLEAR"]);
  });
});

it("offers the role only to a reader who may also see roles", () => {
  const keys = (...seen: ResourceCode[]) =>
    buildEditableFields([], rights("PEOPLE.PROFILE"), rights("PEOPLE.PROFILE"), t, tCommon, rights(...seen)).map((f) => f.key);

  expect(keys("ROLES.ROLE")).toContain("sys:role");
  expect(keys("PEOPLE.PROFILE")).not.toContain("sys:role");
});

describe("buildEditableFields — sys:policy", () => {
  it("offers Add and Remove of a policy to a reader with the field's EDIT and the policies right", () => {
    const out = buildEditableFields([policyField("EDIT")], rights("PEOPLE.TIME_OFF_POLICIES"), rights(), t, tCommon);

    expect(out.find((f) => f.key === "sys:policy")).toEqual(
      expect.objectContaining({ kind: "association", operations: ["ADD", "REMOVE"], valueSource: "policies" }),
    );
  });

  it("does not offer it without the field's own EDIT grant — who holds a policy is sensitive", () => {
    const out = buildEditableFields([policyField("READ")], rights("PEOPLE.TIME_OFF_POLICIES"), rights(), t, tCommon);

    expect(out.some((f) => f.key === "sys:policy")).toBe(false);
  });

  it("does not offer it without the right to manage policies", () => {
    const out = buildEditableFields([policyField("EDIT")], rights("PEOPLE.PROFILE"), rights(), t, tCommon);

    expect(out.some((f) => f.key === "sys:policy")).toBe(false);
  });
});

describe("buildEditableFields — the department", () => {
  const department = {
    id: "sys:department", key: "department", label: "Department", type: AttributeType.REFERENCE, isSystem: true, level: "READ",
    viewScopes: ["COMPANY"], valueSource: "departments", cardinality: "ONE",
  } as FieldDTO;

  it("is offered to whoever edits departments, or edits the people", () => {
    const offered = (...held: ResourceCode[]) => buildEditableFields([department], rights(...held), rights(), t, tCommon).length > 0;
    expect(offered("ORG.DEPARTMENT")).toBe(true);
    expect(offered("ORG.OFFICE")).toBe(false);
    expect(buildEditableFields([department], rights("PEOPLE.PROFILE"), rights(), t, tCommon).map((f) => f.key)).toContain("sys:department");
  });
});
