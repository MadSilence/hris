export const ROLES_QUERY_KEY = "ROLES";

export const rolesQueryKeys = {
  roles: () => [ROLES_QUERY_KEY] as const,
  rolePermissions: (roleId: string) => [ROLES_QUERY_KEY, "permissions", roleId] as const,
  roleFieldAccess: (roleId: string) => [ROLES_QUERY_KEY, "field-access", roleId] as const,
  roleUsers: (roleId: string, q: string | null) =>
    [ROLES_QUERY_KEY, "users", roleId, q ?? ""] as const,
  roleDeleteImpact: (roleId: string) => [ROLES_QUERY_KEY, "delete-impact", roleId] as const,
  roleRestoreImpact: (roleId: string) => [ROLES_QUERY_KEY, "restore-impact", roleId] as const,
  roleAccessPreview: (roleIds: string[]) => [ROLES_QUERY_KEY, "access-preview", roleIds.join("|")] as const,
};
