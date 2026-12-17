import { AttributeType, type AttributeGroupKey, type AttributeKey } from "@/models/attribute";
import type { Attribute } from "@/models/attribute/Attribute";
import type { AttributeGroup } from "@/models/attribute/AttributeGroup";
import type { FieldDTO } from "@/models/user/fields";
import { partialMock } from "@/test/types";
import { planRecordSections, type RecordRowSpec, type RecordSectionSpec } from "./sectionPlan";

const attribute = (id: string, name: string, systemKey: AttributeKey | null = null, sortOrder = 0) =>
  partialMock<Attribute>({ id, name, type: AttributeType.TEXT, sortOrder, systemKey });
const group = (id: string, name: string, systemKey: AttributeGroupKey | null, attributes: Attribute[], sortOrder = 0) =>
  partialMock<AttributeGroup>({ id, name, sortOrder, systemKey, attributes });
const field = (id: string, group: string) => partialMock<FieldDTO>({ id, label: id, group, isSystem: true });

const rowName = (row: RecordRowSpec) =>
  row.kind === "system" ? row.field.id : row.kind === "attribute" ? row.attribute.name : `derived:${row.key}`;
const names = (section: RecordSectionSpec) => section.groups.map((g) => g.map(rowName));

describe("planRecordSections", () => {
  it("lays the built-in fields and the worked-out rows out in noddo's sections and groups", () => {
    const sections = planRecordSections(
      [field("sys:email", "Account"), field("sys:job", "Organization"), field("sys:hire_date", "Employment"), field("sys:two_step", "Account")],
      [],
      ["workSchedule", "loginMethod"],
    );
    expect(sections.map((s) => s.key)).toEqual(["employment", "account"]);
    expect(names(sections[0])).toEqual([["sys:job"], ["sys:hire_date", "derived:workSchedule"], ["sys:email"]]);
    expect(names(sections[1])).toEqual([["derived:loginMethod", "sys:two_step"]]);
  });

  it("places a seeded field by its key, whatever the company renamed it or its section to", () => {
    const sections = planRecordSections([], [
      group("g1", "Persönlich", "PERSONAL", [
        attribute("a1", "Wohnadresse", "HOME_ADDRESS", 1),
        attribute("a2", "Notfallkontakte", "EMERGENCY_CONTACTS", 2),
        attribute("a3", "Hobbys", "HOBBIES", 0),
        attribute("a4", "Lieblingsfarbe", null, 3),
      ]),
      group("g2", "Beschäftigung", "EMPLOYMENT", [attribute("a5", "Personalnummer", "EMPLOYEE_ID"), attribute("a6", "Kündigungsfrist", "NOTICE_PERIOD")]),
    ], ["probationStatus"]);
    expect(sections.map((s) => s.key)).toEqual(["employment", "personal", "emergency"]);
    expect(names(sections[0])).toEqual([["Personalnummer"], ["derived:probationStatus", "Kündigungsfrist"]]);
    // The company's own field in a noddo section is a group of its own, after noddo's.
    expect(names(sections[1])).toEqual([["Wohnadresse"], ["Hobbys"], ["Lieblingsfarbe"]]);
    expect(names(sections[2])).toEqual([["Notfallkontakte"]]);
  });

  it("puts the overtime block, the last salary review and the tax id in Payroll; qualifications in three parts", () => {
    const sections = planRecordSections([], [
      group("g1", "Payroll", "PAYROLL", [attribute("a1", "Tax ID", "TAX_ID")]),
      group("g2", "Qualifications", "QUALIFICATIONS", [
        attribute("a2", "Training completed", "TRAINING", 0),
        attribute("a3", "Certificates", "CERTIFICATES", 1),
        attribute("a4", "Education", "EDUCATION", 2),
      ]),
    ], ["lastSalaryReview", "overtime"]);
    expect(sections.map((s) => s.key)).toEqual(["payroll", "qualifications"]);
    expect(names(sections[0])).toEqual([["derived:overtime", "derived:lastSalaryReview", "Tax ID"]]);
    expect(names(sections[1])).toEqual([["Education"], ["Certificates"], ["Training completed"]]);
  });

  it("leaves the public profile's section out and keeps a company's own section after noddo's", () => {
    const sections = planRecordSections([field("sys:two_step", "Account")], [
      group("g8", "Public profile", "PUBLIC_PROFILE", [attribute("a1", "About me", "ABOUT_ME")]),
      group("g9", "Hobbies", null, [attribute("a2", "Climbing")]),
    ]);
    expect(sections.map((s) => s.key ?? s.name)).toEqual(["account", "Hobbies"]);
  });

  it("draws no section that has nothing in it", () => {
    expect(planRecordSections([], [group("g1", "Bank details", "BANK_DETAILS", [])])).toEqual([]);
  });
});
