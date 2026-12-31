import { useQuery } from "@tanstack/react-query";
import { notificationsService } from "@/components/modules/notifications/services/notificationsService";
import { getWaitingCountQueryKey } from "@/components/modules/notifications/utils/notificationsQueryKeys";
import { useAnswersHeld } from "@/components/modules/notifications/utils/answersHeld";

const REFETCH_INTERVAL_MS = 45_000;

/**
 * The number beside Inbox: what waits on the reader. No WebSocket in the project — freshness comes from polling and
 * refetch on focus. While an answer given in the inbox can still be undone the number stands, as the panel's does.
 */
export const useWaitingCount = () => {
  const held = useAnswersHeld();
  return useQuery({
    queryKey: getWaitingCountQueryKey(),
    queryFn: () => notificationsService.waitingCount(),
    refetchInterval: REFETCH_INTERVAL_MS,
    refetchOnWindowFocus: true,
    enabled: !held,
  });
};
