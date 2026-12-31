import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { notificationsService } from "@/components/modules/notifications/services/notificationsService";
import {
  NOTIFICATIONS_QUERY_KEY,
  getNotificationPagesQueryKey,
} from "@/components/modules/notifications/utils/notificationsQueryKeys";
import type { InboxList } from "@/models/notifications";

/** The updates or History, a page at a time: the next page starts after the last line of the one before. */
export const useNotificationPages = (list: InboxList) =>
  useInfiniteQuery({
    queryKey: getNotificationPagesQueryKey(list),
    queryFn: ({ pageParam }) => notificationsService.list(list, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
    refetchOnWindowFocus: true,
  });

export const useInvalidateNotifications = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_QUERY_KEY] });
};
