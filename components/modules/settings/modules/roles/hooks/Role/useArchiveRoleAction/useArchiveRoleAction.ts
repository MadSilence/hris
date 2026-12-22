import { archiveRoleAction } from "@/components/modules/settings/modules/roles/actions/Role/archiveRoleAction/archiveRoleAction";
import { useRoleMutation } from "@/components/modules/settings/modules/roles/hooks/Role/useRoleMutation";

export const useArchiveRoleAction = () => useRoleMutation(archiveRoleAction, { stepUp: true });
