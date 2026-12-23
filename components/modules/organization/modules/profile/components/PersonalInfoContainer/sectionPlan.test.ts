import { AttributeType, type AttributeGroupKey, type ProfileSystemField } from "@/models/attribute";
import type { Attribute } from "@/models/attribute/Attribute";
import type { AttributeGroup } from "@/models/attribute/AttributeGroup";
import type { FieldDTO } from "@/models/user/fields";
import { partialMock } from "@/test/types";
import { planRecordSections, requiredSystemFields, type RecordRowSpec, type RecordSectionSpec } from "./sectionPlan";

const attribute = (name: string, sortOrder: number, block = 0) =>
  partialMock<Attribute>({ id: name, name, type: AttributeType.TEXT, sortOrder, block });
const place = (fieldId: string, sortOrder: number, block = 0, required = false) =>
  partialMock<ProfileSystemField>({ fieldId, sortOrder, block, required, hidden: false });
const group = (name: string, systemKey: AttributeGroupKey | null, sortOrder: number, attributes: Attribute[], systemFields: ProfileSystemField[] = []) =>
  partialMock<AttributeGroup>({ id: name, name, sortOrder, systemKey, attributes, systemFields });
const field = (id: string) => partialMock<FieldDTO>({ id, label: id, isSystem: true });

const rowName = (row: RecordRowSpec) =>
  row.kind === "system" ? row.field.id : row.kind === "attribute" ? row.attribute.name : `derived:${row.key}`;
const names = (section: RecordSectionSpec) => section.groups.map((g) => g.map(rowName));

describe("planRecordSections", () => {
  it("lays fields out in the company's order, a new group where a new block starts", () => {
    const sections = planRecordSections([field("sys:email"), field("sys:job")], [
      group("Arbeit", "EMPLOYMENT", 2, [attribute("Badge", 2), attribute("Desk", 4, 1)], [place("sys:job", 3, 1), place("sys:email", 1)]),
      group("Equipment", null, 1, [attribute("Laptop", 1)]),
    ]);
    expect(sections.map((s) => [s.id, s.key, s.name])).toEqual([["Equipment", null, "Equipment"], ["section:employment", "employment", "Arbeit"]]);
    expect(names(sections[1])).toEqual([["sys:email", "Badge"], ["sys:job", "Desk"]]);
  });

  it("stands a worked-out value beside its field, wherever that was moved", () => {
    const sections = planRecordSections([field("sys:role"), field("sys:two_step")], [
      group("Personal", "PERSONAL", 1, [], [place("sys:probation_end", 1), place("derived:work_schedule", 2)]),
      group("Account", "ACCOUNT", 2, [], [place("sys:role", 1), place("sys:two_step", 2)]),
    ], ["lastLogin", "loginMethod", "accountStatus", "probationStatus", "workSchedule"]);
    expect(names(sections[0])).toEqual([["derived:probationStatus", "derived:workSchedule"]]);
    expect(names(sections[1])).toEqual([["derived:accountStatus", "sys:role", "derived:loginMethod", "sys:two_step", "derived:lastLogin"]]);
  });

  it("draws nothing for a worked-out value whose field is hidden", () => {
    expect(planRecordSections([], [group("Employment", "EMPLOYMENT", 1, [])], ["probationStatus", "workSchedule"])).toEqual([]);
  });

  it("keeps the holiday calendar and the policies after the work schedule, or at the end of Employment where it is hidden", () => {
    const keys = ["workSchedule", "holidayCalendar", "timeOffPolicies"] as const;
    const [beside] = planRecordSections([], [group("Employment", "EMPLOYMENT", 1, [attribute("Badge", 2)], [place("derived:work_schedule", 1)])], [...keys]);
    expect(names(beside)).toEqual([["derived:workSchedule", "derived:holidayCalendar", "derived:timeOffPolicies", "Badge"]]);
    const [closing] = planRecordSections([], [group("Employment", "EMPLOYMENT", 1, [attribute("Badge", 2)])], [...keys]);
    expect(names(closing)).toEqual([["Badge"], ["derived:holidayCalendar", "derived:timeOffPolicies"]]);
  });

  it("opens Payroll with the overtime block and the last salary review", () => {
    const [payroll] = planRecordSections([], [group("Payroll", "PAYROLL", 1, [attribute("Tax ID", 1)])], ["lastSalaryReview", "overtime"]);
    expect(names(payroll)).toEqual([["derived:overtime", "derived:lastSalaryReview"], ["Tax ID"]]);
  });

  it("leaves out the public profile and a section with nothing in it", () => {
    expect(planRecordSections([], [
      group("Public profile", "PUBLIC_PROFILE", 1, [attribute("About me", 1)]),
      group("Bank details", "BANK_DETAILS", 2, []),
    ])).toEqual([]);
  });

  it("keeps a field the layout does not name, at the end of Employment", () => {
    const [employment] = planRecordSections([field("sys:new"), field("sys:email")], [group("Employment", "EMPLOYMENT", 1, [], [place("sys:email", 1)])]);
    expect(names(employment)).toEqual([["sys:email"], ["sys:new"]]);
  });

  it("reads which built-in fields are required", () => {
    expect([...requiredSystemFields([group("Employment", "EMPLOYMENT", 1, [], [place("sys:job", 1, 0, true), place("sys:team", 2)])])]).toEqual(["sys:job"]);
  });
});
