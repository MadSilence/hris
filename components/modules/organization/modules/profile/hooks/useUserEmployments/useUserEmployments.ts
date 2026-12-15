"use client";

import { useQuery } from "@tanstack/react-query";
import type { Employment } from "@/models/user/Employment";
import { useAppDataContext } from "@/components/providers/AppDataProvider";

export const USER_EMPLOYMENTS_QUERY_KEY = "USER_EMPLOYMENTS";

/**
 * A person's earlier employments, newest first. `hireDate` is in the key: a re-hire moves it and archives the
 * employment that ended, and the re-hire knows nothing about this query.
 */
export const useUserEmployments = (userId: string, hireDate?: string | null) => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<Employment[]>({
    queryKey: [USER_EMPLOYMENTS_QUERY_KEY, userId, hireDate ?? null],
    queryFn: () => internalApiClient.get<Employment[]>(`/users/${userId}/employments`),
    enabled: Boolean(userId),
  });
};
