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

/** Organization › People with "Skills: {skill}". */
export const peopleBySkillHref = (skillsFieldId: string, skillId: string): string =>
  peopleWith([skillFilter(skillsFieldId, skillId)]);

/** Organization › People filtered by one team — "See all {n}". */
export const peopleByTeamHref = (teamId: string): string =>
  peopleWith([{ field: "sys:team", op: "in", values: [teamId] }]);

export const publicProfileHref = (userId: string): string => `/organization/people/${userId}/public-profile`;
