"use client";

import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { lifecycleQueryKeys } from "@/components/modules/lifecycle/hooks";
import { getWaitingOnMeQueryKey } from "@/components/modules/notifications/utils/notificationsQueryKeys";
import type { DetailsChoices, DetailsRequest, ProfileChange } from "@/models/profileChanges";

const keys = {
  root: ["PROFILE_CHANGES"] as const,
  of: (userId: string) => [...keys.root, "of", userId] as const,
  mine: () => [...keys.root, "mine"] as const,
  choices: (userIds: string[]) => [...keys.root, "choices", userIds] as const,
};

/** What waits for approval on a person, as far as the reader may know of it; to the person also what was declined. */
export const useProfileChanges = (userId: string) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<ProfileChange[]>({
    queryKey: keys.of(userId),
    queryFn: () => internalApiClient.get<ProfileChange[]>(`/users/${userId}/profile-changes`),
    enabled: Boolean(userId),
  });
};

/** What these people have empty and the reader may ask them for. */
export const useDetailsChoices = (userIds: string[], enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<DetailsChoices>({
    queryKey: keys.choices(userIds),
    queryFn: () => internalApiClient.query<DetailsChoices>("/profile-requests/choices", { userIds }),
    enabled: enabled && userIds.length > 0,
  });
};

/** The details the reader was asked for and still owes. */
export const useMyDetailsRequests = (enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<DetailsRequest[]>({
    queryKey: keys.mine(),
    queryFn: () => internalApiClient.get<DetailsRequest[]>("/profile-requests/mine"),
    enabled,
  });
};

/** After a change is asked for, decided or taken back, and after a request: a request closes with its last answer. */
export const useInvalidateProfileChanges = () => {
  const queryClient = useQueryClient();
  return useCallback(
    () => Promise.all([
      queryClient.invalidateQueries({ queryKey: keys.root }),
      queryClient.invalidateQueries({ queryKey: getWaitingOnMeQueryKey() }),
      queryClient.invalidateQueries({ queryKey: lifecycleQueryKeys.myTasksRoot }),
    ]),
    [queryClient],
  );
};
