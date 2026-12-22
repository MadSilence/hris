import { renameRoleAction } from "@/components/modules/settings/modules/roles/actions/Role/renameRoleAction/renameRoleAction";
import { useRoleMutation } from "@/components/modules/settings/modules/roles/hooks/Role/useRoleMutation";

export const useRenameRoleAction = () => useRoleMutation(renameRoleAction);
