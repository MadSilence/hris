import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { useQuery } from "@tanstack/react-query";
import {
  AttributeDeleteImpact,
  GroupDeleteImpact,
} from "@/models/attribute/DeleteImpact";

/**
 * One retry: a dead impact endpoint should make the dialog say "unknown" quickly, not "checking" for
 * seconds with Delete enabled.
 */
const IMPACT_RETRY = 1;

export const useAttributeDeleteImpact = (attributeId: string | null) => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<AttributeDeleteImpact>({
    queryKey: ["ATTRIBUTE_DELETE_IMPACT", attributeId],
    queryFn: () =>
      internalApiClient.get<AttributeDeleteImpact>(`/attributes/${attributeId}/delete-impact`),
    enabled: !!attributeId,
    staleTime: 0,
    retry: IMPACT_RETRY,
  });
};

export const useGroupDeleteImpact = (groupId: string | null) => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<GroupDeleteImpact>({
    queryKey: ["GROUP_DELETE_IMPACT", groupId],
    queryFn: () =>
      internalApiClient.get<GroupDeleteImpact>(`/groups/${groupId}/delete-impact`),
    enabled: !!groupId,
    staleTime: 0,
    retry: IMPACT_RETRY,
  });
};
