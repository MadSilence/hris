import type { FilterDTO } from "@/models/user/fields";

/** Organization › People on these filters: ordinary ones, which the reader can take off. */
export const peopleTableHref = (filters: FilterDTO[]): string =>
  `/organization/people?${new URLSearchParams({ f: JSON.stringify(filters) }).toString()}`;

/**
 * "See all" on a unit's card: People on that unit — a department with everything inside it — and on Active: the card
 * counts headcount, so the list says the same number. Both are ordinary filters the reader can take off.
 */
export const unitPeopleHref = (field: "sys:department" | "sys:team", id: string): string =>
  peopleTableHref([
    { field, op: field === "sys:department" ? "in_subtree" : "in", values: [id] },
    { field: "sys:status", op: "eq", value: "ACTIVE" },
  ]);
