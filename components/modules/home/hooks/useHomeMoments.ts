"use client";

import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { HomeMoments } from "@/models/home";
import { HOME_MOMENTS_QK } from "./homeMomentsQueryKey";
import { toldFirstTimeOffAction, welcomedBackAction } from "../actions";

/** An anniversary today, a first time off approved, what happened while the reader was off. Refused or down: nothing. */
export const useHomeMoments = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<HomeMoments>({
    queryKey: HOME_MOMENTS_QK,
    queryFn: () => internalApiClient.get<HomeMoments>("/home/moments"),
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: true,
  });
};

/** Each is said once: taken off the page at once and recorded for the next login. A failed record only says it again. */
export const useMomentSeen = () => {
  const queryClient = useQueryClient();
  const without = useCallback(
    (gone: Partial<HomeMoments>) =>
      queryClient.setQueryData<HomeMoments>(HOME_MOMENTS_QK, (now) => (now ? { ...now, ...gone } : now)),
    [queryClient],
  );
  return {
    welcomedBack: useCallback(
      (lastDay: string) => {
        without({ welcomeBack: null });
        void welcomedBackAction(lastDay);
      },
      [without],
    ),
    toldFirstTimeOff: useCallback(() => {
      without({ firstTimeOff: false });
      void toldFirstTimeOffAction();
    }, [without]),
  };
};
