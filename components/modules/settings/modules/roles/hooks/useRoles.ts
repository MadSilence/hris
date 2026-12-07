import { InternalApiClient } from "@/components/clients/apiClient";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { useQuery } from "@tanstack/react-query";
import { Role } from "@/models/role/Role";
import { useQueryClient } from "@tanstack/react-query";
import { rolesQueryKeys, ROLES_QUERY_KEY } from "@/components/modules/settings/modules/roles/utils/rolesQueryKeys";

export { ROLES_QUERY_KEY };

const getRoles = async (apiClient: InternalApiClient): Promise<Role[]> =>
  apiClient.get<Role[]>("/roles");

/** @param enabled false holds the read back — for a reader who may be refused it until they act. */
export const useRoles = ({ enabled = true }: { enabled?: boolean } = {}) => {
  const {internalApiClient} = useAppDataContext();

  return useQuery<Role[]>({
    queryKey: rolesQueryKeys.roles(),
    queryFn: () => getRoles(internalApiClient),
    enabled,
    /**
     * Several components read this at once (the role detail page's container and both panels); with the
     * default staleTime of 0 each mount refetches. Every mutation invalidates the key, so five minutes cannot
     * serve a stale answer after a change.
     */
    staleTime: 5 * 60 * 1000,
  });
};

export const useInvalidateRolesQuery = () => {
  const queryClient = useQueryClient();

  return () => {
    void queryClient.invalidateQueries({ queryKey: rolesQueryKeys.roles() });
  };
};
