import { useQuery } from "@tanstack/react-query";
import { internalApiClient } from "@/components/clients/apiClient";
import type { WaitingOnMe } from "@/models/notifications";
import { getWaitingOnMeQueryKey } from "@/lib/queryKeys/notifications";

/**
 * What waits on the signed-in person — the one list (`/me/actions`) Home's *Waiting on you* and a profile's bar
 * read. Refreshed after every successful write anywhere in the app (`QueryClientProviderWrapper`): approving leave,
 * ticking a task, agreeing to a page or signing all change it, and the list must not lag behind any of them.
 */
export const useWaitingOnMe = (enabled = true) =>
  useQuery({
    queryKey: getWaitingOnMeQueryKey(),
    queryFn: () => internalApiClient.get<WaitingOnMe>("/me/actions"),
    enabled,
    staleTime: 15_000,
  });
