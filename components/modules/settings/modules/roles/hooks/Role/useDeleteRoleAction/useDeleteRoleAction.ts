import { deleteRoleAction } from "@/components/modules/settings/modules/roles/actions/Role/deleteRoleAction/deleteRoleAction";
import { useRoleMutation } from "@/components/modules/settings/modules/roles/hooks/Role/useRoleMutation";

export const useDeleteRoleAction = () => useRoleMutation(deleteRoleAction, { stepUp: true });
