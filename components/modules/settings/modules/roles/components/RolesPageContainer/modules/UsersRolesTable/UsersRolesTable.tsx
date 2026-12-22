"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/desact/table";
import UsersRolesTableSkeleton from "./UsersRolesTableSkeleton";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";
import { Badge } from "@/components/desact/badge";
import { Button } from "@/components/desact/button";
import { Role } from "@/models/role/Role";
import { UsersSearchItemDTO } from "@/models/user/fields";
import { useCanAccess } from "@/components/auth/useAccess";
import {
  AssignRolesModal
} from "@/components/modules/settings/modules/roles/components/RolesPageContainer/modules/UsersRolesTable/modals/AssignRolesModal";

import { ListEmptyState } from "@/components/feedback/ListEmptyState";
import { DataTable, stickyColumn } from "@/components/ui/DataTable";
import { fittedFrame, useFittedTable, type TableColumn } from "@/components/ui/FittedColumns";
import { displayName } from "@/models/user/personName";

export interface UsersRolesTableProps {
  userRows?: UsersSearchItemDTO[];
  usersLoading: boolean;
  /** The search text, so the empty screen can tell a miss from an empty list. */
  query?: string;
  allRoles: Role[];
  onApplyRoles?: (
    userId: string,
    roleIds: string[],
    currentRoleIds: string[],
  ) => void | Promise<void>;
  isApplyingRoles?: boolean;
  applyRolesErrorMessage?: string;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
}

/** Person, Position, Roles — the roles wrap, so their column takes what is left. */
const COLUMNS: TableColumn[] = [
  { cap: 280, least: 200, guess: 240 },
  { cap: 280, least: 140, guess: 200 },
  { cap: 480, least: 220, guess: 300 },
];

export default function UsersRolesTable({
  userRows,
  usersLoading,
  query,
  allRoles,
  onApplyRoles,
  isApplyingRoles = false,
  applyRolesErrorMessage,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
}: UsersRolesTableProps) {
  const hasUsers = (userRows?.length ?? 0) > 0;
  const [selectedUser, setSelectedUser] =
    React.useState<UsersSearchItemDTO | null>(null);

  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const canAssignRoles = useCanAccess("PEOPLE.PROFILE", "MANAGE");

  const fit = useFittedTable(COLUMNS, userRows, [userRows, usersLoading]);

  return (
    <>
      <DataTable
        {...fittedFrame(fit)}
        scroll="both"
        surface="card"
        frameClassName="max-h-full"
        after={hasMore && (
          <div className="flex justify-center py-3">
            <Button type="button" variant="secondary" size="sm" onClick={onLoadMore} disabled={isLoadingMore}>
              {isLoadingMore ? tCommon("states.loading") : t("roles.assigned.loadMore")}
            </Button>
          </div>
        )}
      >
        <TableHeader className="sticky top-0 z-10 bg-card">
          <TableRow>
            <TableHead className="pl-4" style={fit.head(0)} {...stickyColumn("name")}>{t("roles.assigned.columns.user")}</TableHead>
            <TableHead style={fit.head(1)}>{t("roles.assigned.columns.position")}</TableHead>
            <TableHead style={fit.head(2)}>{t("roles.users.columnRoles")}</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
            {usersLoading && <UsersRolesTableSkeleton rows={5}/>}

            {!usersLoading &&
              hasUsers &&
              userRows!.map((person) => {
                const fullName =
                  displayName(person) ||
                  person.email ||
                  t("roles.assigned.unnamed");
                const rowClass = `border-divider ${canAssignRoles ? "cursor-pointer hover:bg-subtle" : ""}`;
                return (
                  <TableRow
                    key={person.id}
                    className={rowClass}
                    onClick={() => {
                      if (canAssignRoles) setSelectedUser(person);
                    }}
                  >
                    <TableCell className="py-2 pl-4" {...stickyColumn("name")}>
                      <UserChip
                        id={person.id}
                        name={fullName}
                        avatarUrl={person.avatarUrl}
                        firstName={person.firstName}
                        lastName={person.lastName}
                        email={person.email}
                      />
                    </TableCell>

                    <TableCell className="truncate text-tertiary">{person.jobName}</TableCell>

                    <TableCell>
                      {person.roles?.length ? (
                        <div className="flex flex-wrap gap-1.5">
                          {person.roles.map((r) => (
                            <Badge key={r.id} variant="neutral" className="font-normal">
                              {r.name}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        null
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}

            {!usersLoading && !hasUsers && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={3}>
                  {/*
                    No create action: people are not added from the roles screen, so this is the one
                    empty state on a list that genuinely has nothing to offer.
                  */}
                  <ListEmptyState
                    query={query}
                    scene="people"
                    title={t("roles.users.emptyTitle")}
                    description={t("roles.users.emptyDescription")}
                  />
                </TableCell>
              </TableRow>
            )}
        </TableBody>
      </DataTable>

      <AssignRolesModal
        isOpen={!!selectedUser}
        user={selectedUser}
        allRoles={allRoles}
        isLoading={isApplyingRoles}
        errorMessage={applyRolesErrorMessage}
        onCancelAction={() => setSelectedUser(null)}
        onApplyAction={async (userId, roleIds) => {
          const currentRoleIds = (selectedUser?.roles ?? []).map((role) => role.id);

          try {
            await onApplyRoles?.(userId, roleIds, currentRoleIds);
            setSelectedUser(null);
          } catch {
          }
        }}
      />
    </>
  );
}
