import type { RoleFieldAccessDTO, UpdateRoleFieldAccessRequest } from "@/api/modules/roles/dto/RoleFieldAccessDTO";
import { rolesQueryKeys } from "@/lib/queryKeys/roles";
import { useRoleGrants } from "./useRoleGrants";

export const useRoleFieldAccess = (roleId: string) =>
  useRoleGrants<RoleFieldAccessDTO, UpdateRoleFieldAccessRequest>(roleId, "field-access", rolesQueryKeys.roleFieldAccess(roleId));
