import type { FilterDTO } from "@/models/user/fields";
import { bareOptionId } from "@/models/attribute/attributeValue";

const peopleWith = (filters: FilterDTO[]): string =>
  `/organization/people?${new URLSearchParams({ f: JSON.stringify(filters) }).toString()}`;

/** The skills filter on People — "Skills: Figma" — the one place every way to a skill leads. */
export const skillFilter = (skillsFieldId: string, skillId: string): FilterDTO => ({
  field: skillsFieldId,
  op: "has_any",
  values: [`opt:${bareOptionId(skillId)}`],
});

/** Organization › People with "Skills: {skill}", as many as the skill's count says. */
export const peopleBySkillHref = (skillsFieldId: string, skillId: string): string =>
  peopleWith([skillFilter(skillsFieldId, skillId)]);

/** Organization › People filtered by one team — "See all {n}", where the number is of those who work here now. */
export const peopleByTeamHref = (teamId: string): string =>
  peopleWith([
    { field: "sys:team", op: "in", values: [teamId] },
    { field: "sys:status", op: "eq", value: "ACTIVE" },
  ]);

export const publicProfileHref = (userId: string): string => `/organization/people/${userId}/public-profile`;
