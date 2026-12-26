"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { SessionDTO } from "@/api/modules/sessions/dto";
import {
  endMyOtherSessionsAction,
  endMySessionAction,
} from "@/components/modules/sessions/actions";
import { unwrapAction } from "@/lib/errors/unwrapAction";

export const MY_SESSIONS_QK = ["MY_SESSIONS"] as const;

/** The reader's own signed-in browsers. */
export const useMySessions = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<SessionDTO[]>({
    queryKey: MY_SESSIONS_QK,
    queryFn: () => internalApiClient.get<SessionDTO[]>("/auth/sessions"),
  });
};

export const useInvalidateMySessions = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: MY_SESSIONS_QK });
};

export const useEndMySession = () => {
  const invalidate = useInvalidateMySessions();
  return useMutation({
    mutationFn: async (id: string) => unwrapAction(await endMySessionAction(id)),
    onSuccess: () => void invalidate(),
  });
};

export const useEndMyOtherSessions = () => {
  const invalidate = useInvalidateMySessions();
  return useMutation({
    mutationFn: async () => unwrapAction(await endMyOtherSessionsAction()),
    onSuccess: () => void invalidate(),
  });
};
