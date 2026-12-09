import { useInfiniteQuery } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { ActivityLogFilters, ActivityLogPage } from "@/models/activityLog";
import { logsQueryKeys } from "@/components/modules/settings/modules/logs/utils/logsQueryKeys";

/** The backend caps this at 200; 50 is what one screen plus a little scroll needs. */
const PAGE_SIZE = 50;

/**
 * The journal, a page at a time. Cursor-based: rows arrive while somebody scrolls, so an offset would repeat or
 * skip them. The cursor is the backend's opaque `(created_at, id)` keyset, handed back as is.
 */
export const useActivityLogs = (filters: ActivityLogFilters) => {
  const { internalApiClient } = useAppDataContext();

  const query = useInfiniteQuery<ActivityLogPage>({
    queryKey: logsQueryKeys.list(filters),
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) => {
      const params = new URLSearchParams({ limit: String(PAGE_SIZE) });
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value);
      });
      if (pageParam) params.set("cursor", String(pageParam));

      return internalApiClient.get<ActivityLogPage>(`/activity-logs?${params.toString()}`);
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });

  const items = query.data?.pages.flatMap((page) => page.items) ?? [];

  return { ...query, items };
};
