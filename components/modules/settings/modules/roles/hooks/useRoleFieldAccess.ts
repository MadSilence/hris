import type { RoleFieldAccessDTO, UpdateRoleFieldAccessRequest } from "@/api/modules/roles/dto/RoleFieldAccessDTO";
import { rolesQueryKeys } from "@/components/modules/settings/modules/roles/utils/rolesQueryKeys";
import { useRoleGrants } from "./useRoleGrants";

export const useRoleFieldAccess = (roleId: string) =>
  useRoleGrants<RoleFieldAccessDTO, UpdateRoleFieldAccessRequest>(roleId, "field-access", rolesQueryKeys.roleFieldAccess(roleId));
