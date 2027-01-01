import { useQuery } from "@tanstack/react-query";
import { internalApiClient } from "@/components/clients/apiClient";
import { getWaitingCountQueryKey } from "@/lib/queryKeys/notifications";
import { useAnswersHeld } from "@/components/modules/waiting/lib/answersHeld";

const REFETCH_INTERVAL_MS = 45_000;

/**
 * The number beside Inbox: what waits on the reader. No WebSocket in the project — freshness comes from polling and
 * refetch on focus. While an answer given in the inbox can still be undone the number stands, as the panel's does.
 */
export const useWaitingCount = () => {
  const held = useAnswersHeld();
  return useQuery({
    queryKey: getWaitingCountQueryKey(),
    queryFn: async () => (await internalApiClient.get<{ count: number }>("/me/actions/count")).count,
    refetchInterval: REFETCH_INTERVAL_MS,
    refetchOnWindowFocus: true,
    enabled: !held,
  });
};
