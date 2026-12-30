import { dateToISO, isoToDate } from "@/lib/date";
import { readFilters } from "@/lib/filtersInAddress";
import type { CompanyCalendarGrouping } from "@/models/calendar";
import type { FilterDTO } from "@/models/user/fields";
import { parseCalendarGrouping } from "@/components/modules/calendar/lib/grouping";
import type { BoardScale } from "@/components/modules/calendar/lib/boardGeometry";

/**
 * A calendar state as an address (Share, Home's Who's out): read once on load, written back as it changes. A saved
 * view is personal, so another reader's link keeps only its filters. It carries no right — the receiver sees what
 * their own access allows.
 */
export type CalendarUrlState = {
  view: string | null;
  filters: FilterDTO[];
  grouping: CompanyCalendarGrouping | null;
  scale: BoardScale;
  from: string | null;
  person: string | null;
};

export const BUILT_IN_VIEWS = { everyone: "everyone", myTeam: "my-team" } as const;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
/** The 45th of the 13th month has the shape of a date, and 30 February would become 2 March. */
const isCalendarDay = (value: string): boolean => ISO_DATE.test(value) && dateToISO(isoToDate(value)) === value;
const ID = /^[\w-]{1,64}$/;

export const parseCalendarUrl = (params: Pick<URLSearchParams, "get">): CalendarUrlState => {
  const view = params.get("view");
  const from = params.get("from");
  const person = params.get("person");
  return {
    view: view && ID.test(view) ? view : null,
    filters: readFilters(params.get("f")),
    grouping: parseCalendarGrouping(params.get("group")?.toUpperCase()),
    scale: params.get("scale") === "week" ? "week" : "month",
    from: from && isCalendarDay(from) ? from : null,
    person: person && ID.test(person) ? person : null,
  };
};

/** The query string for a state — empty parts left out, so a plain board is a plain `/calendar`. */
export const calendarUrlQuery = (state: CalendarUrlState): string => {
  const params = new URLSearchParams();
  if (state.view) params.set("view", state.view);
  if (state.filters.length > 0) params.set("f", JSON.stringify(state.filters));
  if (state.grouping) params.set("group", state.grouping.toLowerCase());
  if (state.scale === "week") params.set("scale", "week");
  if (state.from) params.set("from", state.from);
  if (state.person) params.set("person", state.person);
  const query = params.toString();
  return query ? `?${query}` : "";
};

/** `/calendar?waitingOn={policyId}` opens *All requests* over the board on what waits on that policy. */
export const WAITING_ON_PARAM = "waitingOn";

export const waitingOnPolicyHref = (policyId: string): string =>
  `/calendar?${WAITING_ON_PARAM}=${encodeURIComponent(policyId)}`;

/** With {@link WAITING_ON_PARAM}: only the requests that go lower than the policy lets a balance go. */
export const BELOW_LIMIT_PARAM = "belowLimit";

export const belowLimitHref = (policyId: string): string => `${waitingOnPolicyHref(policyId)}&${BELOW_LIMIT_PARAM}=1`;

/** Home's Who's out opens the calendar on one person. */
export const calendarPersonHref = (userId: string): string =>
  `/calendar${calendarUrlQuery({ view: null, filters: [], grouping: null, scale: "month", from: null, person: userId })}`;
