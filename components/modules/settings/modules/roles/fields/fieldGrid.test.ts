import type { AttributeGroup } from "@/models/attribute";
import type { FieldDTO } from "@/models/user/fields";
import { partialMock } from "@/test/types";
import { EMPTY_CELL, type FieldAccessDraft } from "../utils/fieldAccessDraft";
import { boxOf, copyToSection, countFieldChanges, fieldAdds, fieldBox, fieldChanges, fieldFloor, fieldSections, levelsOf, pickField, pickIn } from "./fieldGrid";

const F = "sys:phone";
const draft = (part: Partial<typeof EMPTY_CELL>): FieldAccessDraft => ({ [F]: { ...EMPTY_CELL, ...part } });
const none: FieldAccessDraft = {};

describe("the profile fields of a role", () => {
  it("counts Whole company in the narrower boxes without writing it there", () => {
    const next = pickField(none, none, none, F, "company", { level: "VIEW", wide: false });
    expect(next).toEqual(draft({ COMPANY: "VIEW" }));
    expect(fieldBox(next, none, F, "own").level).toBe("VIEW");
    expect(fieldFloor(next, none, F, "reports").level).toBe("VIEW");
    expect(countFieldChanges(none, next, [F])).toBe(1);
  });

  it("does not give again what everyone has", () => {
    const base = draft({ SELF: "EDIT" });
    expect(fieldAdds(draft({ SELF: "EDIT" }), base, F, "own")).toBe(false);
    expect(pickField(draft({ SELF: "MANAGE" }), draft({ SELF: "MANAGE" }), base, F, "own", { level: "EDIT", wide: false })).toEqual(draft({}));
  });

  it("keeps the level of everyone below when only the direct reports' changes", () => {
    const saved = draft({ DIRECT_REPORTS: "EDIT", ALL_REPORTS: "VIEW" });
    expect(pickField(saved, saved, none, F, "reports", { level: "MANAGE", wide: false }))
      .toEqual(draft({ DIRECT_REPORTS: "MANAGE", ALL_REPORTS: "VIEW" }));
    const wide = draft({ DIRECT_REPORTS: "EDIT", ALL_REPORTS: "EDIT" });
    expect(pickField(wide, wide, none, F, "reports", { level: "EDIT", wide: false })).toEqual(draft({ DIRECT_REPORTS: "EDIT" }));
  });

  it("is back to what was saved once the box says it again", () => {
    const saved = draft({ ALL_REPORTS: "VIEW" });
    const away = pickField(saved, saved, none, F, "reports", { level: "NONE", wide: false });
    expect(pickField(away, saved, none, F, "reports", { level: "VIEW", wide: true })).toEqual(saved);
  });

  it("says what is gained and lost", () => {
    expect(fieldChanges(draft({ SELF: "EDIT" }), draft({ SELF: "VIEW", COMPANY: "VIEW" }), none, [F])).toEqual([
      { id: F, column: "own", gain: false, box: { level: "VIEW", wide: false } },
      { id: F, column: "company", gain: true, box: { level: "VIEW", wide: false } },
    ]);
  });

  const row = (id: string, rest: Partial<FieldDTO> = {}) => partialMock<FieldDTO>({ id, mayAsk: true, ...rest });
  const name = row("sys:first_name", { configurable: false });

  it("offers approval over one's own field alone, and where a change can wait", () => {
    expect(levelsOf(row("attr:iban"), "own")).toContain("ASK");
    expect(levelsOf(row("attr:iban"), "company")).not.toContain("ASK");
    expect(levelsOf(row("sys:hire_date", { mayAsk: false }), "own")).not.toContain("ASK");
    expect(levelsOf(name, "own")).toEqual(["VIEW", "ASK", "EDIT"]);
    expect(levelsOf(name, "company")).toEqual([]);
  });

  it("writes both parts of the legal name from its one row, and never that it is seen", () => {
    const asked = pickIn(none, none, none, name, "own", { level: "ASK", wide: false });
    expect([asked["sys:first_name"].SELF, asked["sys:last_name"].SELF]).toEqual(["ASK", "ASK"]);
    const seen = pickIn(asked, asked, none, name, "own", { level: "VIEW", wide: false });
    expect([seen["sys:first_name"].SELF, seen["sys:last_name"].SELF]).toEqual(["NONE", "NONE"]);
    expect(boxOf(seen, none, name, "own").level).toBe("VIEW");
  });

  it("copies a level down one column of the section, past the fields that cannot have it", () => {
    const from = row("attr:a");
    const fields = [name, from, row("attr:b"), row("sys:hire_date", { mayAsk: false }), row("attr:c")];
    const start: FieldAccessDraft = {
      "attr:a": { ...EMPTY_CELL, SELF: "ASK" },
      "attr:b": { ...EMPTY_CELL, SELF: "EDIT", COMPANY: "VIEW" },
      "attr:c": { ...EMPTY_CELL, SELF: "ASK" },
      "sys:hire_date": { ...EMPTY_CELL, SELF: "VIEW" },
    };
    const { draft: next, count } = copyToSection(start, start, none, fields, from, "own");
    expect(count).toBe(2);
    expect(next["attr:b"]).toEqual({ ...EMPTY_CELL, SELF: "ASK", COMPANY: "VIEW" });
    expect(next["sys:first_name"].SELF).toBe("ASK");
    expect(next["sys:hire_date"].SELF).toBe("VIEW");
  });

  it("lays the fields out as the profile does, the ones in no section last", () => {
    const field = (id: string, isSystem: boolean) => partialMock<FieldDTO>({ id, isSystem });
    const group = partialMock<AttributeGroup>({
      id: "g1", name: "Personal", sortOrder: 1,
      systemFields: [partialMock({ fieldId: "sys:phone", sortOrder: 2 }), partialMock({ fieldId: "sys:gone", sortOrder: 3 })],
      attributes: [partialMock({ id: "a1", sortOrder: 1 })],
    });
    const sections = fieldSections([field("sys:phone", true), field("sys:email", true), field("attr:a1", false)], [group]);
    expect(sections.map((one) => [one.id, one.fields.map(({ id }) => id)])).toEqual([
      ["g1", ["attr:a1", "sys:phone"]],
      ["built-in", ["sys:email"]],
    ]);
  });
});
