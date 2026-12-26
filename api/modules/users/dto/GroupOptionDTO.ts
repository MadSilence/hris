/** One value a list of people can be grouped by — a department, a team or an office — as `GET /users/group-options` names it. */
export type GroupOptionDTO = { id: string; name: string };

/** How many people one group holds in a search; `id` is null for those with no value. */
export type GroupCountDTO = { id: string | null; count: number };

/** The dimensions `GET /users/group-options` answers for. */
export type PeopleGroupingParam = "DEPARTMENT" | "TEAM" | "OFFICE";
