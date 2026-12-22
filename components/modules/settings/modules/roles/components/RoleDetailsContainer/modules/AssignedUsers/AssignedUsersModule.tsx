"use client";

import { ErrorState } from "@/components/feedback/ErrorState";
import { useState } from "react";
import { useDebouncedValue } from "@/components/modules/organization/modules/profile/hooks/useDebouncedValue";
import { useRoleUsers } from "@/components/modules/settings/modules/roles/hooks/useRoleUsers";
import {
  useRemoveUserFromRoleAction
} from "@/components/modules/settings/modules/roles/hooks/Role/useRemoveUserFromRoleAction/useRemoveUserFromRoleAction";
import { triggerExportDownload } from "@/components/modules/settings/shared/ExportDataModal";
import AssignedUsersTable from "./AssignedUsersTable";
import type { Role } from "@/models/role/Role";
import type { UsersSearchItemDTO } from "@/models/user/fields";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ForbiddenError } from "@/components/clients/exceptions";

export interface AssignedUsersModuleProps {
  roleId: string;
  role?: Role;
  isLoading?: boolean;
}

export default function AssignedUsersModule({ roleId, role, isLoading = false }: AssignedUsersModuleProps) {
  const [query, setQuery] = useState("");
  const settledQuery = useDebouncedValue(query.trim(), 300);
  // The backend searches from two letters on; one letter lists everybody.
  const search = settledQuery.length >= 2 ? settledQuery : null;

  const {
    items,
    isLoading: usersLoading,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useRoleUsers(roleId, search);
  const removeUser = useRemoveUserFromRoleAction();
  if (error instanceof ForbiddenError) return <AccessDenied/>;
  if (error) return <ErrorState error={error} compact />;

  const rows: UsersSearchItemDTO[] = items;
  const loading = isLoading || usersLoading;

  return (
    <AssignedUsersTable
      roleId={roleId}
      role={role}
      rows={rows}
      isLoading={loading}
      hasMore={hasNextPage}
      isLoadingMore={isFetchingNextPage}
      onLoadMore={() => void fetchNextPage()}
      query={query}
      onQueryChange={setQuery}
      onExport={({ format }) => {
        void triggerExportDownload(`/api/roles/${roleId}/users/export`, format);
      }}
      // A refusal (the last System Owner) rejects into the confirmation, which shows it and stays open.
      onRemoveUser={(userId) => removeUser.mutateAsync({ userId, roleId })}
    />
  );
}
