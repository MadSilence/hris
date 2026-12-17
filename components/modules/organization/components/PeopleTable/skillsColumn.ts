import { bareOptionId, optionValueId, optionValueLabel } from "@/models/attribute/attributeValue";
import type { FilterDTO } from "@/models/user/fields";
import type { PeopleColumn } from "./PeopleTable";

/** "Skills: Figma" on the table — the Skills field's column and the skills it asks for, bare ids. */
export type SkillsFilter = { fieldId: string; skillIds: string[] };

/** The Skills filter among the table's filters; null when there is none, or it asks for nobody. */
export function skillsFilterOf(filters: FilterDTO[], skillsFieldId: string | null): SkillsFilter | null {
  if (!skillsFieldId) return null;
  const skillIds = filters
    .filter((f) => f.field === skillsFieldId && f.op === "has_any")
    .flatMap((f) => f.values ?? [])
    .map((v) => bareOptionId(String(v)));
  return skillIds.length ? { fieldId: skillsFieldId, skillIds: [...new Set(skillIds)] } : null;
}

/**
 * The columns with Skills right after Team while the table is filtered by a skill — the column explains why each
 * person is listed. A Skills column already chosen stays where it was.
 */
export function withSkillsColumn(columns: PeopleColumn[], skills: PeopleColumn | null): PeopleColumn[] {
  if (!skills || columns.some((c) => c.id === skills.id)) return columns;
  const team = columns.findIndex((c) => c.id === "sys:team");
  const at = team >= 0 ? team + 1 : columns.length;
  return [...columns.slice(0, at), { ...skills, checked: true }, ...columns.slice(at)];
}

export type SkillChip = { id: string | null; label: string; matching: boolean };

/** A person's skills for the cell: the ones the filter asks for first, then the rest in their own order. */
export function orderSkillsForCell(values: unknown, matchingIds: string[]): SkillChip[] {
  const list = Array.isArray(values) ? values : [];
  const wanted = new Set(matchingIds.map(bareOptionId));
  const chips = list
    .map((v): SkillChip | null => {
      const label = optionValueLabel(v);
      if (!label) return null;
      const id = optionValueId(v);
      return { id, label, matching: id != null && wanted.has(bareOptionId(id)) };
    })
    .filter((c): c is SkillChip => c !== null);
  return [...chips.filter((c) => c.matching), ...chips.filter((c) => !c.matching)];
}
