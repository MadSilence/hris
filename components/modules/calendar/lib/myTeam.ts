import type { FilterDTO } from "@/models/user/fields";

/**
 * "My team": the reader's own teams or anybody below them. An "or" the flat filter list cannot say, so it is one
 * marker the server reads as the reader's own team — whoever opens a link or a view with it sees their own.
 */
export const MY_TEAM_FILTER: FilterDTO = { field: "sys:my_team", op: "eq" };

export const isMyTeamFilter = (filter: FilterDTO): boolean => filter.field === MY_TEAM_FILTER.field;

/** The filters with "My team" taken out, and whether it was there. */
export const splitMyTeam = (filters: FilterDTO[]): { myTeam: boolean; rest: FilterDTO[] } => ({
  myTeam: filters.some(isMyTeamFilter),
  rest: filters.filter((filter) => !isMyTeamFilter(filter)),
});
