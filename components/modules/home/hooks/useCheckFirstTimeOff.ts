"use client";

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { HomeMoments } from "@/models/home";
import { HOME_MOMENTS_QK } from "./homeMomentsQueryKey";

/**
 * Right after a request that nobody has to approve: whether it was the reader's first time off, which the app then says
 * by itself instead of "sent". False when it cannot be read.
 */
export const useCheckFirstTimeOff = () => {
  const { internalApiClient } = useAppDataContext();
  const queryClient = useQueryClient();
  return useCallback(async () => {
    try {
      const moments = await queryClient.fetchQuery<HomeMoments>({
        queryKey: HOME_MOMENTS_QK,
        queryFn: () => internalApiClient.get<HomeMoments>("/home/moments"),
        staleTime: 0,
      });
      return moments.firstTimeOff;
    } catch {
      return false;
    }
  }, [internalApiClient, queryClient]);
};
