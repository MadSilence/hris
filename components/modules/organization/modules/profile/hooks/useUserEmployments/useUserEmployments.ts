"use client";

import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSWRConfig } from "swr";
import type { CurrentEmployment, Employment } from "@/models/user/Employment";
import type { PositionHistory } from "@/models/user/PositionHistory";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { userScheduledChangesQueryKey } from "@/components/modules/organization/modules/profile/hooks/useUserScheduledChanges";

export const USER_EMPLOYMENTS_QUERY_KEY = "USER_EMPLOYMENTS";
export const CURRENT_EMPLOYMENT_QUERY_KEY = "CURRENT_EMPLOYMENT";
export const POSITION_HISTORY_QUERY_KEY = "POSITION_HISTORY";

/** A person's earlier employments, newest first. Read when the card lists them. */
export const useUserEmployments = (userId: string, enabled = true) => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<Employment[]>({
    queryKey: [USER_EMPLOYMENTS_QUERY_KEY, userId],
    queryFn: () => internalApiClient.get<Employment[]>(`/users/${userId}/employments`),
    enabled: Boolean(userId) && enabled,
  });
};

/** The Employment card's head: since when, ended or not, how many earlier, and the planned employment. */
export const useCurrentEmployment = (userId: string) => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<CurrentEmployment>({
    queryKey: [CURRENT_EMPLOYMENT_QUERY_KEY, userId],
    queryFn: () => internalApiClient.get<CurrentEmployment>(`/users/${userId}/employment`),
    enabled: Boolean(userId),
  });
};

/** How the person's position changed, newest first. Read when its window opens. */
export const usePositionHistory = (userId: string, enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<PositionHistory>({
    queryKey: [POSITION_HISTORY_QUERY_KEY, userId],
    queryFn: () => internalApiClient.get<PositionHistory>(`/users/${userId}/position-history`),
    enabled: Boolean(userId) && enabled,
  });
};

/**
 * After anything that changes an employment: the card's head, the earlier list, the pending changes the header and
 * the fields read, and the person, whose job and dates the card draws.
 */
export const useInvalidateEmployment = () => {
  const queryClient = useQueryClient();
  // The person lives in the profile's own SWR cache, so this provider's `mutate`.
  const { mutate } = useSWRConfig();
  return useCallback(
    async (userId: string) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [CURRENT_EMPLOYMENT_QUERY_KEY, userId] }),
        queryClient.invalidateQueries({ queryKey: [USER_EMPLOYMENTS_QUERY_KEY, userId] }),
        queryClient.invalidateQueries({ queryKey: [POSITION_HISTORY_QUERY_KEY, userId] }),
        queryClient.invalidateQueries({ queryKey: userScheduledChangesQueryKey(userId) }),
        mutate(`/api/users/${userId}`),
      ]);
    },
    [queryClient, mutate],
  );
};
