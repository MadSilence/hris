"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { PEOPLE_SEARCH_QK } from "@/components/modules/organization/hooks/usePeopleSearch/usePeopleSearch";
import type { DueList, RetentionSettings } from "@/models/leaverRetention";

export const LEAVER_RETENTION_KEY = "LEAVER_RETENTION";

export const useRetentionSettings = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<RetentionSettings>({
    queryKey: [LEAVER_RETENTION_KEY, "settings"],
    queryFn: () => internalApiClient.get<RetentionSettings>("/leaver-retention"),
  });
};

export const useDueForErasure = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<DueList>({
    queryKey: [LEAVER_RETENTION_KEY, "due"],
    queryFn: () => internalApiClient.get<DueList>("/leaver-retention/due"),
  });
};

/** The setting's count and the list move together: a keep or an erase changes both, and an erase the People list. */
export const useInvalidateLeaverRetention = () => {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: [PEOPLE_SEARCH_QK] });
    return queryClient.invalidateQueries({ queryKey: [LEAVER_RETENTION_KEY] });
  };
};
