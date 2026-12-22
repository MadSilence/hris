"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/desact/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/desact/tabs";
import { Shield01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { ListToolbar } from "@/components/ui/ListToolbar";
import RolesPageHeader from "./RolesPageHeader";
import RolesTable from "@/components/modules/settings/modules/roles/components/RolesPageContainer/modules/RolesTable/RolesTable";
import UsersRolesTable
  from "@/components/modules/settings/modules/roles/components/RolesPageContainer/modules/UsersRolesTable/UsersRolesTable";
import { Role } from "@/models/role/Role";
import { UsersSearchItemDTO } from "@/models/user/fields";

export type RolesTableView = "roles" | "users";

export interface RolesPageViewProps {
  view: RolesTableView;
  onViewChange: (view: RolesTableView) => void;
  query: string;
  onQueryChange: (value: string) => void;
  roleRows: Role[] | undefined;
  /** Every role, unfiltered — for the assign form and the name-collision check. */
  allRoles?: Role[];
  archivedRoleCount?: number;
  showArchived?: boolean;
  onShowArchivedChange?: (showArchived: boolean) => void;
  userRows?: UsersSearchItemDTO[] | undefined;
  rolesLoading: boolean;
  usersLoading: boolean;
  hasMoreUsers?: boolean;
  isLoadingMoreUsers?: boolean;
  onLoadMoreUsers?: () => void;
  onCreateRole?: (values: { name: string; description?: string }) => void | Promise<void>;
  /** Role templates for Add Role → "Choose from a template". */
  roleTemplates?: { id: string; name: string; description?: string }[];
  onCreateRoleFromTemplate?: (values: { templateId: string; name?: string }) => void;
  onRenameRole?: (roleId: string, values: { name: string; description?: string; version?: number }) => void | Promise<void>;
  onDuplicateRole?: (roleId: string, values: { name: string }) => void | Promise<void>;
  onDeleteRole?: (roleId: string) => void | Promise<void>;
  onArchiveRole?: (roleId: string, archived: boolean) => void | Promise<void>;
  onExportRoles?: (values: { format: "csv" | "xlsx" }) => void;
  onApplyRoles?: (userId: string, roleIds: string[], currentRoleIds: string[]) => void | Promise<void>;
  isCreatingRole?: boolean;
  isSavingRoleName?: boolean;
  isDeletingRole?: boolean;
  isAssigningRoles?: boolean;
  createRoleErrorMessage?: string;
  saveRoleNameErrorMessage?: string;
  deleteRoleErrorMessage?: string;
  assignRolesErrorMessage?: string;
  onClearErrors?: () => void;
}

export default function RolesPageView({
  view,
  onViewChange,
  query,
  onQueryChange,
  roleRows,
  allRoles,
  archivedRoleCount = 0,
  showArchived = false,
  onShowArchivedChange,
  userRows,
  rolesLoading,
  usersLoading,
  hasMoreUsers = false,
  isLoadingMoreUsers = false,
  onLoadMoreUsers,
  onCreateRole,
  roleTemplates,
  onCreateRoleFromTemplate,
  onRenameRole,
  onDuplicateRole,
  onDeleteRole,
  onArchiveRole,
  onExportRoles,
  onApplyRoles,
  isCreatingRole = false,
  isSavingRoleName = false,
  isDeletingRole = false,
  isAssigningRoles = false,
  createRoleErrorMessage,
  saveRoleNameErrorMessage,
  deleteRoleErrorMessage,
  assignRolesErrorMessage,
  onClearErrors,
}: RolesPageViewProps) {
  const [addOpen, setAddOpen] = React.useState(false);
  const t = useTranslations("settings");
  return (
    <Card className="flex h-full min-h-0 flex-col border-0 gap-3">
      <CardHeader className="px-0 py-0 shrink-0">
        <div className="space-y-3">
          <Tabs value={view} onValueChange={(v) => onViewChange(v as RolesTableView)}>
            <TabsList className="w-fit">
              <TabsTrigger value="roles" className="flex items-center gap-2">
                <Icon icon={Shield01Icon} size="sm" />
                {t("roles.page.tabRoles")}
              </TabsTrigger>

              <TabsTrigger value="users" className="flex items-center gap-2">
                <Icon icon={UserGroupIcon} size="sm" />
                {t("roles.page.tabUsers")}
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <ListToolbar
            search={{ searchIn: "roles", value: query, onChange: onQueryChange }}
            archived={
              view === "roles" && onShowArchivedChange
                ? {
                    count: archivedRoleCount,
                    showing: showArchived,
                    onChange: onShowArchivedChange,
                  }
                : undefined
            }
            primary={
              <RolesPageHeader
                existingRoleNames={(allRoles ?? roleRows ?? []).map((role) => role.name)}
                onCreateRole={onCreateRole}
                templates={roleTemplates}
                onCreateRoleFromTemplate={onCreateRoleFromTemplate}
                onExportRoles={onExportRoles}
                isCreatingRole={isCreatingRole}
                createRoleErrorMessage={createRoleErrorMessage}
                addOpen={addOpen}
                onAddOpenChange={setAddOpen}
              />
            }
          />
        </div>
      </CardHeader>

      <CardContent className="px-0 pb-0 flex-1 min-h-0 overflow-y-auto">
        {view === "roles" ? (
          <RolesTable
            roleRows={roleRows}
            allRoles={allRoles}
            rolesLoading={rolesLoading}
            query={query}
            showArchived={showArchived}
            onRenameRole={onRenameRole}
            onDuplicateRole={onDuplicateRole}
            onDeleteRole={onDeleteRole}
            onArchiveRole={onArchiveRole}
            isSavingRoleName={isSavingRoleName}
            isDeletingRole={isDeletingRole}
            saveRoleNameErrorMessage={saveRoleNameErrorMessage}
            deleteRoleErrorMessage={deleteRoleErrorMessage}
            onClearErrors={onClearErrors}
            onAddRole={() => setAddOpen(true)}
          />
        ) : (
          <UsersRolesTable
            userRows={userRows}
            usersLoading={usersLoading}
            query={query}
            // Archived roles come through too: the form hides the ones nobody holds and keeps the
            // ones a person still has, so they can at least be taken off.
            allRoles={allRoles ?? roleRows ?? []}
            onApplyRoles={onApplyRoles}
            isApplyingRoles={isAssigningRoles}
            applyRolesErrorMessage={assignRolesErrorMessage}
            hasMore={hasMoreUsers}
            isLoadingMore={isLoadingMoreUsers}
            onLoadMore={onLoadMoreUsers}
          />
        )}
      </CardContent>
    </Card>
  );
}
