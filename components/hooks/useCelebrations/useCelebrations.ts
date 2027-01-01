"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { homeQueryKeys } from "@/lib/queryKeys/home";
import type { Celebrations } from "@/models/home";

export const useCelebrations = (upcoming: boolean, enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<Celebrations>({
    queryKey: homeQueryKeys.celebrations(upcoming),
    queryFn: () => internalApiClient.get<Celebrations>(`/home/celebrations?upcoming=${upcoming}`),
    enabled,
    staleTime: 5 * 60_000,
  });
};
