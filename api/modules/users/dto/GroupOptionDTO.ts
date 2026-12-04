/** One value a list of people can be grouped by — a department, a team or an office — as `GET /users/group-options` names it. */
export type GroupOptionDTO = { id: string; name: string };

/** The dimensions `GET /users/group-options` answers for. */
export type PeopleGroupingParam = "DEPARTMENT" | "TEAM" | "OFFICE";
