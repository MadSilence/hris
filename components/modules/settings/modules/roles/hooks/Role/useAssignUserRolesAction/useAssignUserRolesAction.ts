import { useQueryClient } from "@tanstack/react-query";
import { assignUserRolesAction } from "@/components/modules/settings/modules/roles/actions/Role/assignUserRolesAction/assignUserRolesAction";
import { useRoleMutation } from "@/components/modules/settings/modules/roles/hooks/Role/useRoleMutation";
import { PEOPLE_SEARCH_QK } from "@/components/modules/organization/hooks/usePeopleSearch/usePeopleSearch";
import { useInvalidateAccessQuery } from "@/components/auth/useAccess";

export type AssignUserRolesPayload = {
  userId: string;
  roleIds: string[];
  currentRoleIds: string[];
};

const asChange = ({ userId, roleIds, currentRoleIds }: AssignUserRolesPayload) => assignUserRolesAction({
  userId,
  assignRoleIds: roleIds.filter((id) => !currentRoleIds.includes(id)),
  removeRoleIds: currentRoleIds.filter((id) => !roleIds.includes(id)),
});

export const useAssignUserRolesAction = () => {
  const queryClient = useQueryClient();
  const invalidateOwnAccess = useInvalidateAccessQuery();
  return useRoleMutation(asChange, {
    stepUp: true,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [PEOPLE_SEARCH_QK] });
      // The reader may have changed their own roles; the stored copy of their access goes too.
      await invalidateOwnAccess();
    },
  });
};
