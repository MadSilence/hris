import type { RolePermissionsDTO, UpdateRolePermissionsRequest } from "@/api/modules/roles/dto/RolePermissionsDTO";
import { rolesQueryKeys } from "@/components/modules/settings/modules/roles/utils/rolesQueryKeys";
import { useRoleGrants } from "./useRoleGrants";

export const useRolePermissions = (roleId: string) =>
  useRoleGrants<RolePermissionsDTO, UpdateRolePermissionsRequest>(roleId, "permissions", rolesQueryKeys.rolePermissions(roleId));
