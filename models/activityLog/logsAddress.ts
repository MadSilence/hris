import type { ActivityLogFilters } from "./ActivityLogEntry";

const KEYS = ["from", "to", "module", "verb", "action", "actorUserId", "actorType", "objectType", "targetUserId", "search", "via"] as const satisfies readonly (keyof ActivityLogFilters)[];

/** The Logs page on these filters. */
export const logsHref = (filters: ActivityLogFilters): string => {
  const params = new URLSearchParams();
  KEYS.forEach((key) => {
    const value = filters[key];
    if (value) params.set(key, value);
  });
  const query = params.toString();
  return `/settings/admin/logs${query ? `?${query}` : ""}`;
};

/** The filters an address of the Logs page carries. */
export const logsFiltersIn = (params: { get: (key: string) => string | null } | null): ActivityLogFilters =>
  Object.fromEntries(KEYS.flatMap((key) => (params?.get(key) ? [[key, params.get(key)]] : [])));
