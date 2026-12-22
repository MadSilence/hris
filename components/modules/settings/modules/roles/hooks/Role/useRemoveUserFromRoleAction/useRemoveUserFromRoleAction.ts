import { useQueryClient } from "@tanstack/react-query";
import { removeUserFromRoleAction } from "@/components/modules/settings/modules/roles/actions/Role/removeUserFromRoleAction/removeUserFromRoleAction";
import { useRoleMutation } from "@/components/modules/settings/modules/roles/hooks/Role/useRoleMutation";
import { useInvalidateAccessQuery } from "@/components/auth/useAccess";
import { PEOPLE_SEARCH_QK } from "@/components/modules/organization/hooks/usePeopleSearch/usePeopleSearch";

export const useRemoveUserFromRoleAction = () => {
  const queryClient = useQueryClient();
  const invalidateOwnAccess = useInvalidateAccessQuery();
  return useRoleMutation(removeUserFromRoleAction, {
    stepUp: true,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [PEOPLE_SEARCH_QK] });
      // Taking a role off oneself narrows what the screen may offer at once.
      await invalidateOwnAccess();
    },
  });
};
