"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { DueList, RetentionSettings } from "@/models/leaverRetention";

export const LEAVER_RETENTION_KEY = "LEAVER_RETENTION";

export const useRetentionSettings = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<RetentionSettings>({
    queryKey: [LEAVER_RETENTION_KEY, "settings"],
    queryFn: () => internalApiClient.get<RetentionSettings>("/leaver-retention"),
  });
};

export const useDueForDeletion = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<DueList>({
    queryKey: [LEAVER_RETENTION_KEY, "due"],
    queryFn: () => internalApiClient.get<DueList>("/leaver-retention/due"),
  });
};

/** The setting's count and the list move together: a keep or a delete changes both. */
export const useInvalidateLeaverRetention = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: [LEAVER_RETENTION_KEY] });
};
