"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useRoles } from "@/components/modules/settings/modules/roles/hooks/useRoles";
import { usePeopleSearchInfinite } from "@/components/modules/organization/hooks/usePeopleSearch";
import { useDebouncedValue } from "@/components/modules/organization/modules/profile/hooks/useDebouncedValue";
import {
  useCreateRoleAction
} from "@/components/modules/settings/modules/roles/hooks/Role/useCreateRoleAction/useCreateRoleAction";
import {
  useRenameRoleAction
} from "@/components/modules/settings/modules/roles/hooks/Role/useRenameRoleAction/useRenameRoleAction";
import {
  useDuplicateRoleAction
} from "@/components/modules/settings/modules/roles/hooks/Role/useDuplicateRoleAction/useDuplicateRoleAction";
import {
  useDeleteRoleAction
} from "@/components/modules/settings/modules/roles/hooks/Role/useDeleteRoleAction/useDeleteRoleAction";
import {
  useAssignUserRolesAction
} from "@/components/modules/settings/modules/roles/hooks/Role/useAssignUserRolesAction/useAssignUserRolesAction";
import {
  useArchiveRoleAction
} from "@/components/modules/settings/modules/roles/hooks/Role/useArchiveRoleAction/useArchiveRoleAction";
import { triggerExportDownload } from "@/components/modules/settings/shared/ExportDataModal";
import { ErrorState } from "@/components/feedback/ErrorState";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ForbiddenError } from "@/components/clients/exceptions";
import RolesPageView, { RolesTableView } from "./RolesPageView";
import { useRouter } from "next/navigation";
import { useTemplates } from "@/components/modules/settings/modules/templates";

const PAGE_SIZE = 50;

const errorMessageOf = (error: unknown) =>
  error instanceof Error ? error.message : undefined;

const RolesPageContainer: React.FC = () => {
  const t = useTranslations("settings");
  const [view, setView] = React.useState<RolesTableView>("roles");
  const [query, setQuery] = React.useState("");
  const [showArchived, setShowArchived] = React.useState(false);

  const trimmedQuery = query.trim();
  const debouncedQuery = useDebouncedValue(trimmedQuery, 300);
  const userSearchQuery = view === "users" && debouncedQuery.length >= 2 ? debouncedQuery : null;

  const { data: roles, isLoading: rolesLoading, error: rolesError } = useRoles();

  const {
    items: userRows,
    isLoading: usersLoading,
    error: peopleError,
    hasNextPage: hasMoreUsers,
    fetchNextPage: fetchMoreUsers,
    isFetchingNextPage: isLoadingMoreUsers,
  } = usePeopleSearchInfinite({
    limit: PAGE_SIZE,
    q: userSearchQuery,
    sortField: "last_name",
    sortDir: "asc",
    selectedFields: null,
    filters: null,
  }, view === "users");

  const router = useRouter();
  // The role templates the reader may apply. A failed read only leaves the switch off: the page does
  // not depend on it.
  const { data: roleTemplates } = useTemplates("ROLE");

  const createRole = useCreateRoleAction();
  const renameRole = useRenameRoleAction();
  const duplicateRole = useDuplicateRoleAction();
  const deleteRole = useDeleteRoleAction();
  const archiveRole = useArchiveRoleAction();
  const assignUserRoles = useAssignUserRolesAction();

  const archivedRoleCount = React.useMemo(
    () => (roles ?? []).filter((role) => role.archived).length,
    [roles],
  );

  /* What the roles table shows: the archived view or everything else, narrowed by the search. */
  const roleTableRows = React.useMemo(() => {
    let rows = (roles ?? []).filter((role) => (showArchived ? role.archived : !role.archived));
    if (view === "roles" && trimmedQuery.length >= 1) {
      const needle = trimmedQuery.toLowerCase();
      rows = rows.filter((role) => role.name.toLowerCase().includes(needle));
    }
    return rows;
  }, [roles, view, trimmedQuery, showArchived]);

  // Below the hooks, and rendered rather than thrown: an error boundary would replace the page and drop the
  // message, so a 403 and a dead backend would read the same.
  // A people list the reader may not read closes the Users tab, not the roles.
  const failure = rolesError ?? (view === "users" ? peopleError : null);
  if (failure instanceof ForbiddenError) return <AccessDenied/>;
  if (failure) return <ErrorState error={failure} title={t("roles.page.loadFailed")}/>;

  return (
    <RolesPageView
      view={view}
      onViewChange={setView}
      query={query}
      onQueryChange={setQuery}
      roleRows={roleTableRows}
      /*
        Every role, unfiltered: the assign-roles form needs the archived ones so a person can be taken
        off them, and the name-collision check needs the ones the search is hiding.
      */
      allRoles={roles ?? []}
      archivedRoleCount={archivedRoleCount}
      showArchived={showArchived}
      onShowArchivedChange={setShowArchived}
      userRows={userRows}
      rolesLoading={rolesLoading}
      usersLoading={usersLoading}
      hasMoreUsers={hasMoreUsers}
      isLoadingMoreUsers={isLoadingMoreUsers}
      onLoadMoreUsers={() => void fetchMoreUsers()}
      onCreateRole={async (values) => {
        await createRole.mutateAsync({ name: values.name, description: values.description });
      }}
      roleTemplates={(roleTemplates ?? []).map((template) => ({ id: template.key, name: template.title, description: template.summary }))}
      // Starting from a template leads into its preview, never straight to a create: the preview is
      // where a name clash and the grants on sensitive fields are decided.
      onCreateRoleFromTemplate={({ templateId }) =>
        router.push(`/settings/general/templates/${encodeURIComponent(templateId)}`)}
      onRenameRole={async (roleId, values) => {
        await renameRole.mutateAsync({
          id: roleId,
          name: values.name,
          description: values.description,
          version: values.version,
        });
      }}
      onDuplicateRole={async (roleId, values) => {
        await duplicateRole.mutateAsync({ id: roleId, name: values.name });
      }}
      onDeleteRole={async (roleId) => {
        await deleteRole.mutateAsync({ id: roleId });
      }}
      onArchiveRole={async (roleId, archived) => {
        await archiveRole.mutateAsync({ id: roleId, archived });
      }}
      onExportRoles={({ format }) => {
        void triggerExportDownload("/api/roles/export", format);
      }}
      onApplyRoles={async (userId, roleIds, currentRoleIds) => {
        await assignUserRoles.mutateAsync({ userId, roleIds, currentRoleIds });
      }}
      isCreatingRole={createRole.isPending}
      isSavingRoleName={renameRole.isPending || duplicateRole.isPending}
      isDeletingRole={deleteRole.isPending}
      isAssigningRoles={assignUserRoles.isPending}
      createRoleErrorMessage={errorMessageOf(createRole.error)}
      saveRoleNameErrorMessage={errorMessageOf(renameRole.error ?? duplicateRole.error)}
      deleteRoleErrorMessage={errorMessageOf(deleteRole.error)}
      assignRolesErrorMessage={errorMessageOf(assignUserRoles.error)}
      onClearErrors={() => {
        createRole.reset();
        renameRole.reset();
        duplicateRole.reset();
        deleteRole.reset();
        assignUserRoles.reset();
      }}
    />
  );
};

export default RolesPageContainer;
