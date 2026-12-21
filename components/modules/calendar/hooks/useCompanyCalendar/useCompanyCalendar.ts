import { keepPreviousData, useInfiniteQuery, useQueries, useQuery } from "@tanstack/react-query";
import { companyCalendarService } from "@/components/modules/calendar/services/companyCalendarService";
import type { CompanyCalendarGrouping } from "@/models/calendar";
import type { FilterDTO } from "@/models/user/fields";

export const COMPANY_CALENDAR_PEOPLE_QUERY_KEY = "company-calendar-people";
export const COMPANY_CALENDAR_GROUPS_QUERY_KEY = "company-calendar-groups";
export const COMPANY_CALENDAR_VIEW_COUNT_QUERY_KEY = "company-calendar-view-count";
export const COMPANY_CALENDAR_MARKS_QUERY_KEY = "company-calendar-marks";
export const COMPANY_CALENDAR_ABSENCES_QUERY_KEY = "company-calendar-absences";

const PAGE_SIZE = 25;

/** One group of a grouped board; `id: null` is the "no value" group. */
export type CompanyCalendarGroupRef = { by: CompanyCalendarGrouping; id: string | null };

/** The key segment that tells a flat roster, a named group and the "no value" group apart. */
export const groupKeySegment = (group?: CompanyCalendarGroupRef | null): string =>
  group ? `${group.by}:${group.id ?? "none"}` : "flat";

/**
 * The board's rows — the roster, or one group. No dates in the key: moving the window must not restart the infinite
 * query and drop the rows scrolled through. A collapsed or off-screen group passes `enabled: false`.
 */
export const useCompanyCalendarPeople = ({
  q,
  filters,
  group,
  offOn = null,
  enabled = true,
}: {
  q?: string;
  filters?: FilterDTO[];
  group?: CompanyCalendarGroupRef | null;
  offOn?: string | null;
  enabled?: boolean;
}) =>
  useInfiniteQuery({
    queryKey: [
      COMPANY_CALENDAR_PEOPLE_QUERY_KEY,
      q ?? "",
      JSON.stringify(filters ?? []),
      groupKeySegment(group),
      offOn ?? "",
    ],
    queryFn: ({ pageParam }) =>
      companyCalendarService.people({ cursor: pageParam, q, filters, group, offOn, limit: PAGE_SIZE }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    // A group's rows must never borrow another group's: placeholder data would draw the previous
    // key's people under this header for the length of a fetch.
    placeholderData: group ? undefined : keepPreviousData,
    enabled,
  });

/**
 * The count beside each saved view: one read per view, keyed on its filters, so two views with the same filters
 * share it. A count the server refuses is simply not shown.
 */
export const useCompanyCalendarViewCounts = (views: { id: string; filters: FilterDTO[] }[]): Record<string, number> => {
  const results = useQueries({
    queries: views.map((view) => ({
      queryKey: [COMPANY_CALENDAR_VIEW_COUNT_QUERY_KEY, JSON.stringify(view.filters)],
      queryFn: () => companyCalendarService.count({ filters: view.filters }),
      staleTime: 60_000,
    })),
  });
  const counts: Record<string, number> = {};
  views.forEach((view, i) => {
    const total = results[i]?.data;
    if (typeof total === "number") counts[view.id] = total;
  });
  return counts;
};

/**
 * How many of the people the board shows for this search and these filters are off on `day` — the reader's today.
 * Keyed on the day, so the count turns over at midnight with the page's own today.
 */
export const useCompanyCalendarOffCount = ({ q, filters, day }: { q?: string; filters?: FilterDTO[]; day: string }) =>
  useQuery({
    queryKey: [COMPANY_CALENDAR_VIEW_COUNT_QUERY_KEY, "off", day, q ?? "", JSON.stringify(filters ?? [])],
    queryFn: () => companyCalendarService.count({ q, filters, offOn: day }),
    staleTime: 60_000,
  });

/**
 * The headers of a grouped board with a count each. Off while the board is flat.
 *
 * Keyed on the search and the filters like the rows, never on the window: which group a person is
 * in does not change when the month does.
 */
export const useCompanyCalendarGroups = ({
  q,
  filters,
  groupBy,
  offOn = null,
}: {
  q?: string;
  filters?: FilterDTO[];
  groupBy: CompanyCalendarGrouping | null;
  offOn?: string | null;
}) =>
  useQuery({
    queryKey: [COMPANY_CALENDAR_GROUPS_QUERY_KEY, q ?? "", JSON.stringify(filters ?? []), groupBy ?? "", offOn ?? ""],
    queryFn: () => companyCalendarService.groups({ q, filters, offOn, groupBy: groupBy as CompanyCalendarGrouping }),
    enabled: groupBy !== null,
  });

/**
 * The marks covering the loaded rows. The ids are joined into the key, so a new page means one refetch, not a cache
 * miss per row.
 */
export const useCompanyCalendarMarks = ({
  from,
  to,
  userIds,
}: {
  from: string;
  to: string;
  userIds: string[];
}) =>
  useQuery({
    queryKey: [COMPANY_CALENDAR_MARKS_QUERY_KEY, from, to, userIds.join(",")],
    queryFn: () => companyCalendarService.marks({ from, to, userIds }),
    enabled: Boolean(from && to) && userIds.length > 0,
    placeholderData: keepPreviousData,
  });

/**
 * The leave on the rows currently loaded — the same key shape as marks, cached on its own, so a holiday
 * change and a leave change never invalidate each other.
 */
export const useCompanyCalendarAbsences = ({
  from,
  to,
  userIds,
}: {
  from: string;
  to: string;
  userIds: string[];
}) =>
  useQuery({
    queryKey: [COMPANY_CALENDAR_ABSENCES_QUERY_KEY, from, to, userIds.join(",")],
    queryFn: () => companyCalendarService.absences({ from, to, userIds }),
    enabled: Boolean(from && to) && userIds.length > 0,
    placeholderData: keepPreviousData,
  });
