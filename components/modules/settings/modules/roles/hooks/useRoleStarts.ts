import { useQuery } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { RoleStart } from "@/models/role/RoleStart";
import { cancelRoleStartAction, moveRoleStartAction } from "../actions/Role/roleStartActions";
import { rolesQueryKeys } from "../utils/rolesQueryKeys";
import { useRoleMutation } from "./Role/useRoleMutation";

/** Who gets the role on a later day. */
export const useRoleStarts = (roleId: string) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<RoleStart[]>({
    queryKey: rolesQueryKeys.roleStarts(roleId),
    queryFn: () => internalApiClient.get<RoleStart[]>(`/roles/${roleId}/starts`),
  });
};

export const useMoveRoleStart = () => useRoleMutation(moveRoleStartAction);
export const useCancelRoleStart = () => useRoleMutation(cancelRoleStartAction);
