import { momentTyped } from "@/lib/date";
import { activityLogFiltersIn, activityLogParams, type ActivityLogFilters } from "./ActivityLogEntry";

/** The Logs page on these filters. */
export const logsHref = (filters: ActivityLogFilters): string => {
  const query = activityLogParams({ ...filters, withoutLogins: undefined }).toString();
  return `/settings/admin/logs${query ? `?${query}` : ""}`;
};

/** The filters an address of the Logs page carries; hidden logins are the page's own switch. */
export const logsFiltersIn = (params: { get: (key: string) => string | null } | null): ActivityLogFilters => {
  if (!params) return {};
  const { withoutLogins: _, ...filters } = activityLogFiltersIn(params);
  return filters;
};

/** The filters with their days as moments of the reader's clock: the days the list is drawn under. */
export const byReadersDays = ({ from, to, ...rest }: ActivityLogFilters): ActivityLogFilters => ({
  ...rest,
  ...(from ? { from: momentTyped(from.slice(0, 10), "00:00").toISOString() } : {}),
  ...(to ? { to: new Date(momentTyped(to.slice(0, 10), "23:59").getTime() + 59_000).toISOString() } : {}),
});
