import type { AttributeGroup } from "@/models/attribute";
import type { FieldDTO } from "@/models/user/fields";
import { partialMock } from "@/test/types";
import { EMPTY_CELL, type FieldAccessDraft } from "../utils/fieldAccessDraft";
import { countFieldChanges, fieldAdds, fieldBox, fieldChanges, fieldFloor, fieldSections, pickField } from "./fieldGrid";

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
