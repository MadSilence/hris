import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { InternalApiClient } from "@/components/clients/apiClient";
import { AttributeGroup } from "@/models/attribute/AttributeGroup";

export const ATTRIBUTE_GROUPS_QUERY_KEY = "ATTRIBUTE_GROUPS_QUERY_KEY";

const getAttributeGroups = async (apiClient: InternalApiClient): Promise<AttributeGroup[]> =>
  apiClient.get<AttributeGroup[]>("/groups");

export const useAttributeGroups = ({ enabled = true }: { enabled?: boolean } = {}) => {
  const {internalApiClient} = useAppDataContext();

  return useQuery<AttributeGroup[]>({
    queryKey: [ATTRIBUTE_GROUPS_QUERY_KEY],
    queryFn: () => getAttributeGroups(internalApiClient),
    enabled,
    /**
     * Several components read this at once; with the default staleTime of 0 each mount refetches. Every
     * mutation invalidates the key, so five minutes cannot serve a stale answer after a change.
     */
    staleTime: 5 * 60 * 1000,
  });
};

export const useInvalidateAttributeGroupsQuery = () => {
  const queryClient = useQueryClient();

  return () => {
    void queryClient.invalidateQueries({queryKey: [ATTRIBUTE_GROUPS_QUERY_KEY]});
  };
};
