import { useQuery } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { ActivityCatalog } from "@/models/activityLog";
import { logsQueryKeys } from "@/components/modules/settings/modules/logs/utils/logsQueryKeys";

/** The filter vocabulary, from the backend. It changes only with a deploy, so it is fetched once and kept. */
export const useActivityCatalog = () => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<ActivityCatalog>({
    queryKey: logsQueryKeys.catalog(),
    queryFn: () => internalApiClient.get<ActivityCatalog>("/activity-logs/catalog"),
    staleTime: Infinity,
  });
};
