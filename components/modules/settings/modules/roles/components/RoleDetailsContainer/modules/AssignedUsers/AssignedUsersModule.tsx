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
import type { UsersSearchItemDTO } from "@/models/user/fields";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { showError } from "@/lib/errors/errorToast";
import { ForbiddenError } from "@/components/clients/exceptions";

export interface AssignedUsersModuleProps {
  roleId: string;
  roleName?: string;
  isDefaultRole?: boolean;
  isManagerRole?: boolean;
  isSystemOwnerRole?: boolean;
  isArchived?: boolean;
  isLoading?: boolean;
}

export default function AssignedUsersModule({ roleId, roleName, isDefaultRole = false, isManagerRole = false, isSystemOwnerRole = false, isArchived = false, isLoading = false }: AssignedUsersModuleProps) {
  const [query, setQuery] = useState("");
  const debouncedQ = useDebouncedValue(query.trim(), 300);
  const qForApi = debouncedQ.length >= 2 ? debouncedQ : null;

  const {
    items,
    isLoading: usersLoading,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useRoleUsers(roleId, qForApi);
  const removeUser = useRemoveUserFromRoleAction();
  if (error instanceof ForbiddenError) return <AccessDenied/>;
  if (error) return <ErrorState error={error} compact />;

  const rows: UsersSearchItemDTO[] = items;
  const loading = isLoading || usersLoading;

  return (
    <AssignedUsersTable
      roleId={roleId}
      roleName={roleName}
      isDefaultRole={isDefaultRole}
      isManagerRole={isManagerRole}
      isSystemOwnerRole={isSystemOwnerRole}
      isArchived={isArchived}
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
      /*
       * `mutateAsync` rejects on an ERROR envelope (the last System Owner, an archived role), so catch it.
       * The confirmation has closed by the time the answer arrives, hence a card rather than inline text.
       */
      onRemoveUser={async (userId) => {
        try {
          await removeUser.mutateAsync({ userId, roleId });
        } catch (error) {
          showError(error);
        }
      }}
    />
  );
}
