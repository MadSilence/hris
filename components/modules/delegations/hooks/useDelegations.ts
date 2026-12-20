"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { DelegationsDTO, PersonDelegateDTO } from "@/api/modules/delegations/dto";

export const DELEGATIONS_QK = ["MY_DELEGATIONS"] as const;

/** Who decides for the reader while they are on leave, and whose decisions come to the reader. */
export const useDelegations = (enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<DelegationsDTO>({
    queryKey: DELEGATIONS_QK,
    queryFn: () => internalApiClient.get<DelegationsDTO>("/me/delegations"),
    enabled,
  });
};

export const useInvalidateDelegations = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: DELEGATIONS_QK });
};

export const personDelegateQK = (userId: string) => ["PERSON_DELEGATE", userId] as const;

/** Another person's delegate, for the Admin's dialog on their profile. */
export const usePersonDelegate = (userId: string, enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PersonDelegateDTO>({
    queryKey: personDelegateQK(userId),
    queryFn: () => internalApiClient.get<PersonDelegateDTO>(`/users/${userId}/approval-delegate`),
    enabled,
  });
};
