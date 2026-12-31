import { peopleTableHref } from "@/components/modules/organization/components/PeopleViews/utils/peopleTableHref";

export type ChartBy = "people" | "departments";

/** The address keeps the chart's view, so a link and Back open the same one. People is the view with no parameter. */
export const CHART_VIEW_PARAM = "view";

/** The team lit up on the people chart. */
export const CHART_TEAM_PARAM = "team";

/** Anything the chart does not draw opens the people view rather than an empty canvas. */
export const parseChartView = (raw: string | null | undefined): ChartBy =>
  raw === "departments" ? "departments" : "people";

/** The chart's address for a view, every other parameter — the picked person, the lit team — kept as it was. */
export const chartViewHref = (
  pathname: string,
  params: { toString(): string },
  view: ChartBy,
): string => {
  const next = new URLSearchParams(params.toString());
  if (view === "people") next.delete(CHART_VIEW_PARAM);
  else next.set(CHART_VIEW_PARAM, view);
  const query = next.toString();
  return query ? `${pathname}?${query}` : pathname;
};

/** The chart's address with a team lit up, or with none. */
export const chartTeamHref = (pathname: string, params: { toString(): string }, team: string | null): string => {
  const next = new URLSearchParams(params.toString());
  if (team) next.set(CHART_TEAM_PARAM, team);
  else next.delete(CHART_TEAM_PARAM);
  const query = next.toString();
  return query ? `${pathname}?${query}` : pathname;
};

/**
 * "See all" on a unit's card: People on that unit — a department with everything inside it — and on Active: the card
 * counts headcount, so the list says the same number. Both are ordinary filters the reader can take off.
 */
export const unitPeopleHref = (field: "sys:department" | "sys:team", id: string): string =>
  peopleTableHref([
    { field, op: field === "sys:department" ? "in_subtree" : "in", values: [id] },
    { field: "sys:status", op: "eq", value: "ACTIVE" },
  ]);
