import { duplicateRoleAction } from "@/components/modules/settings/modules/roles/actions/Role/duplicateRoleAction/duplicateRoleAction";
import { useRoleMutation } from "@/components/modules/settings/modules/roles/hooks/Role/useRoleMutation";

export const useDuplicateRoleAction = () => useRoleMutation(duplicateRoleAction, { stepUp: true });
