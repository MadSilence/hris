import { orderSkillsForCell, skillsFilterOf, withSkillsColumn } from "./skillsColumn";
import type { PeopleColumn } from "./PeopleTable";

const SKILLS = "attr:skills-field";
const col = (id: string): PeopleColumn => ({ id, label: id, checked: true });

describe("People filtered by a skill", () => {
  it("finds the skills the filter asks for, bare", () => {
    expect(
      skillsFilterOf([{ field: SKILLS, op: "has_any", values: ["opt:figma", "research"] }], SKILLS),
    ).toEqual({ fieldId: SKILLS, skillIds: ["figma", "research"] });
    expect(skillsFilterOf([{ field: "sys:team", op: "in", values: ["t1"] }], SKILLS)).toBeNull();
    expect(skillsFilterOf([{ field: SKILLS, op: "not_has_any", values: ["opt:figma"] }], SKILLS)).toBeNull();
    expect(skillsFilterOf([{ field: SKILLS, op: "has_any", values: ["opt:figma"] }], null)).toBeNull();
  });

  it("shows the Skills column right after Team, once", () => {
    const columns = [col("sys:first_name"), col("sys:job"), col("sys:team"), col("sys:manager")];
    expect(withSkillsColumn(columns, col(SKILLS)).map((c) => c.id)).toEqual([
      "sys:first_name",
      "sys:job",
      "sys:team",
      SKILLS,
      "sys:manager",
    ]);
    const chosen = [col("sys:first_name"), col(SKILLS), col("sys:team")];
    expect(withSkillsColumn(chosen, col(SKILLS))).toBe(chosen);
    expect(withSkillsColumn([col("sys:first_name")], col(SKILLS)).map((c) => c.id)).toEqual(["sys:first_name", SKILLS]);
    expect(withSkillsColumn(columns, null)).toBe(columns);
  });

  it("puts the matching skill first and keeps the rest in their order", () => {
    const value = [
      { id: "opt:research", label: "User research" },
      { id: "opt:sketch", label: "Sketching" },
      { id: "opt:figma", label: "Figma" },
    ];
    expect(orderSkillsForCell(value, ["figma"])).toEqual([
      { id: "opt:figma", label: "Figma", matching: true },
      { id: "opt:research", label: "User research", matching: false },
      { id: "opt:sketch", label: "Sketching", matching: false },
    ]);
    expect(orderSkillsForCell(null, ["figma"])).toEqual([]);
  });
});
