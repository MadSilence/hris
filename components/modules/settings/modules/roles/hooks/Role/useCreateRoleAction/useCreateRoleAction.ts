import { createRoleAction } from "@/components/modules/settings/modules/roles/actions/Role/createRoleAction/createRoleAction";
import { useRoleMutation } from "@/components/modules/settings/modules/roles/hooks/Role/useRoleMutation";

export const useCreateRoleAction = () => useRoleMutation(createRoleAction);
