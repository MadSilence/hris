export type ChartBy = "people" | "departments" | "teams";

/** The address keeps the chart's view, so a link and Back open the same one. People is the view with no parameter. */
export const CHART_VIEW_PARAM = "view";

const UNIT_VIEWS: readonly ChartBy[] = ["departments", "teams"];

/** Anything the chart does not draw opens the people view rather than an empty canvas. */
export const parseChartView = (raw: string | null | undefined): ChartBy =>
  UNIT_VIEWS.find((v) => v === raw) ?? "people";

/** The chart's address for a view, every other parameter — the picked person — kept as it was. */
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

/**
 * "See all" on a unit's card: People on that unit and every unit under it, and on Active — the card counts headcount,
 * so the list says the same number. Both are ordinary filters the reader can take off.
 */
export const unitPeopleHref = (field: "sys:department" | "sys:team", id: string): string =>
  `/organization/people?f=${encodeURIComponent(
    JSON.stringify([
      { field, op: "in_subtree", values: [id] },
      { field: "sys:status", op: "eq", value: "ACTIVE" },
    ]),
  )}`;
