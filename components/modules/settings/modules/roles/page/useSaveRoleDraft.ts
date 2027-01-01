"use client";

import * as React from "react";
import type { RoleDraft } from "@/api/modules/operations/propose/draftRole";
import type { RolePermissionsDTO, UpdateRolePermissionsRequest } from "@/api/modules/roles/dto/RolePermissionsDTO";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { permissionsOf, type AccessDraft } from "@/models/role/grid/draft";
import { useCreateRoleAction } from "../hooks/Role/useCreateRoleAction/useCreateRoleAction";
import { useDuplicateRoleAction } from "../hooks/Role/useDuplicateRoleAction/useDuplicateRoleAction";
import { useInvalidateRolesQuery } from "@/components/hooks/useRoles";

/**
 * Makes a drafted role and gives it its access. A copy is made by the server's own copy, which brings what the role
 * shows of profile fields too. The role made is kept: when only its access was refused, the next try does not make a
 * second one.
 */
export const useSaveRoleDraft = (copyOf: RoleDraft["copyOf"]) => {
  const { internalApiClient } = useAppDataContext();
  const create = useCreateRoleAction();
  const duplicate = useDuplicateRoleAction();
  const refreshRoles = useInvalidateRolesQuery();
  const made = React.useRef<string | null>(null);
  return async ({ name, description, access }: { name: string; description: string | null; access: AccessDraft }): Promise<string> => {
    made.current ??= (copyOf
      ? await duplicate.mutateAsync({ id: copyOf.id, name })
      : await create.mutateAsync({ name, ...(description ? { description } : {}) })).id;
    const path = `/roles/${made.current}/permissions`;
    const { version } = await internalApiClient.get<RolePermissionsDTO>(path);
    await internalApiClient.put<void, UpdateRolePermissionsRequest>(path, { permissions: permissionsOf(access), version });
    refreshRoles();
    return made.current;
  };
};
