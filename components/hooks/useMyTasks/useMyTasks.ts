"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { lifecycleQueryKeys } from "@/lib/queryKeys/lifecycle";
import type { Task } from "@/models/lifecycle";

export const useMyTasks = (includeDone: boolean) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<Task[]>({
    queryKey: lifecycleQueryKeys.myTasks(includeDone),
    queryFn: () => internalApiClient.get<Task[]>(`/tasks/mine${includeDone ? "?includeDone=true" : ""}`),
  });
};
