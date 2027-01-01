"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { tasksQueryKeys } from "@/lib/queryKeys/tasks";
import type { PersonProcessSummary } from "@/models/lifecycle";

export const useProcessSummary = (userId: string, enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PersonProcessSummary[]>({
    queryKey: tasksQueryKeys.processSummary(userId),
    queryFn: () => internalApiClient.get<PersonProcessSummary[]>(`/users/${userId}/process-summary`),
    enabled,
  });
};
