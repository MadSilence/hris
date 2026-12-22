import { useQuery } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { rolesQueryKeys } from "@/components/modules/settings/modules/roles/utils/rolesQueryKeys";
import type { UsersSearchResponseDTO } from "@/models/user/fields";

const FACES = 3;

/** The first few people with a role, for its row in the list. */
export const useRoleFaces = (roleId: string, enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery({
    queryKey: [...rolesQueryKeys.roleUsers(roleId, null), "faces"],
    queryFn: () => internalApiClient.get<UsersSearchResponseDTO>(`/roles/${roleId}/users?limit=${FACES}`),
    enabled,
  });
};
