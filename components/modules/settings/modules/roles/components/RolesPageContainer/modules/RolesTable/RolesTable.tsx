"use client";

import { freeCopyName } from "@/lib/copyName";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { mandatoryKind } from "@/models/role/roleTraits";
import { RoleKindBadge } from "@/components/modules/settings/modules/roles/components/RoleKindBadge";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Role } from "@/models/role/Role";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, } from "@/components/desact/table";
import { type DateFormatter, useDateFormatter } from "@/lib/date";

import { StatusBadge } from "@/components/ui/StatusBadge";
import { DataTable, stickyColumn } from "@/components/ui/DataTable";
import { fittedFrame, useFittedTable, type TableColumn } from "@/components/ui/FittedColumns";
import { ListEmptyState } from "@/components/feedback/ListEmptyState";
import RolesTableSkeleton from "./RolesTableSkeleton";
import { useRoleDeleteImpact } from "@/components/modules/settings/modules/roles/hooks/useRoleDeleteImpact";
import {
  ArchiveConsequencesNotice,
  PausedRulesNotice,
  useArchiveImpact,
  useRestoreImpact,
} from "@/components/modules/archive";
import { RoleImpactList } from "./modals/RoleImpactList";
import RolesTableRowActions from "./RolesTableRowActions";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import {
  DeleteRoleModal
} from "@/components/modules/settings/modules/roles/components/RolesPageContainer/modules/RolesTable/modals/DeleteRoleModal";
import {
  UpsertRoleNameModal
} from "@/components/modules/settings/modules/roles/components/RolesPageContainer/modules/RolesTable/modals/UpsertRoleNameModal";

type RoleActionMode = "rename" | "duplicate";

export interface RolesTableProps {
  roleRows: Role[] | undefined;
  /** Every role, archived and searched-away ones too: a name must not collide with any of them. */
  allRoles?: Role[];
  rolesLoading: boolean;
  /** The search text, so the empty screen can tell a miss from an empty list. */
  query?: string;
  showArchived?: boolean;
  /** `version` is the role's version when the dialog opened — a stale one is refused (E00409). */
  onRenameRole?: (roleId: string, values: { name: string; description?: string; version?: number }) => void | Promise<void>;
  onDuplicateRole?: (roleId: string, values: { name: string }) => void | Promise<void>;
  onDeleteRole?: (roleId: string) => void | Promise<void>;
  onArchiveRole?: (roleId: string, archived: boolean) => void | Promise<void>;
  isSavingRoleName?: boolean;
  isDeletingRole?: boolean;
  saveRoleNameErrorMessage?: string;
  deleteRoleErrorMessage?: string;
  // Clears any stale rename/duplicate/delete error before a new modal opens.
  onClearErrors?: () => void;
  /** Opens Add role — the empty list's action. */
  onAddRole?: () => void;
}

/** Role with its marks, Users, Status, Updated, ⋯. */
const roleHref = (roleId: string) => `/settings/people/roles/${roleId}`;

const COLUMNS: TableColumn[] = [
  { cap: 420, least: 240, guess: 300 },
  { cap: 120, least: 80, guess: 100 },
  { cap: 140, least: 104, guess: 110 },
  { cap: 160, least: 120, guess: 130 },
  48,
];

export default function RolesTable({
  roleRows,
  allRoles,
  rolesLoading,
  query,
  showArchived = false,
  onRenameRole,
  onDuplicateRole,
  onDeleteRole,
  onArchiveRole,
  isSavingRoleName = false,
  isDeletingRole = false,
  saveRoleNameErrorMessage,
  deleteRoleErrorMessage,
  onClearErrors,
  onAddRole,
}: RolesTableProps) {
  const router = useRouter();

  const t = useTranslations("settings");
  const formatDisplayDate = useDateFormatter();
  const tCommon = useTranslations("common");
  const tErrors = useTranslations("errors");
  const [nameModalOpen, setNameModalOpen] = useState(false);
  const [nameModalMode, setNameModalMode] = useState<RoleActionMode>("rename");
  const [nameModalRole, setNameModalRole] =
    useState<{ id: string; name: string; description?: string; version?: number } | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteRole, setDeleteRole] = useState<{ id: string; name: string } | null>(null);

  /*
    Archiving takes the role from everybody who holds it and pauses the flows that give it, and unarchiving
    hands back neither — so both confirm: archiving names who loses it, unarchiving names what each paused
    flow would give it to once turned on.
  */
  const [archiveTarget, setArchiveTarget] = useState<{ id: string; name: string; userCount: number } | null>(null);
  const [archivePending, setArchivePending] = useState(false);
  const [archiveError, setArchiveError] = useState<string | null>(null);

  const [restoreTarget, setRestoreTarget] = useState<{ id: string; name: string } | null>(null);
  const [restorePending, setRestorePending] = useState(false);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const archiveImpact = useRoleDeleteImpact(archiveTarget?.id);
  const consequences = useArchiveImpact("roles", archiveTarget?.id ?? null);
  const restoreImpact = useRestoreImpact("roles", restoreTarget?.id ?? null);

  const confirmRestore = async () => {
    if (!restoreTarget) return;
    setRestorePending(true);
    setRestoreError(null);
    try {
      await onArchiveRole?.(restoreTarget.id, false);
      setRestoreTarget(null);
    } catch (error) {
      setRestoreError(error instanceof Error ? error.message : tErrors("fallback"));
    } finally {
      setRestorePending(false);
    }
  };

  const confirmArchive = async () => {
    if (!archiveTarget) return;
    setArchivePending(true);
    setArchiveError(null);
    try {
      await onArchiveRole?.(archiveTarget.id, true);
      setArchiveTarget(null);
    } catch (error) {
      setArchiveError(error instanceof Error ? error.message : tErrors("fallback"));
    } finally {
      setArchivePending(false);
    }
  };

  // Only fetched while the dialog is open (the hook is disabled without an id).
  const deleteImpact = useRoleDeleteImpact(deleteOpen ? deleteRole?.id : null);

  const hasRoles = (roleRows?.length ?? 0) > 0;

  const openRename = (role: Role) => {
    onClearErrors?.();
    // A snapshot: the version is the one this dialog was opened on, not whatever the list holds later.
    setNameModalRole({ id: role.id, name: role.name, description: role.description, version: role.version });
    setNameModalMode("rename");
    setNameModalOpen(true);
  };

  const openDuplicate = (role: Role) => {
    onClearErrors?.();
    setNameModalRole({ id: role.id, name: role.name });
    setNameModalMode("duplicate");
    setNameModalOpen(true);
  };

  const openDelete = (role: Role) => {
    onClearErrors?.();
    setDeleteRole({ id: role.id, name: role.name });
    setDeleteOpen(true);
  };

  const closeNameModal = () => {
    setNameModalOpen(false);
    setNameModalRole(null);
  };

  const closeDeleteModal = () => {
    setDeleteOpen(false);
    setDeleteRole(null);
  };

  const initialNameForModal = useMemo(() => {
    if (!nameModalRole?.name) return "";
    if (nameModalMode === "duplicate") {
      return freeCopyName(t("roles.table.copyName", { name: nameModalRole.name }), (allRoles ?? roleRows ?? []).map((role) => role.name));
    }
    return nameModalRole.name;
  }, [nameModalMode, nameModalRole?.name, roleRows, allRoles, t]);

  const fit = useFittedTable(COLUMNS, roleRows, [roleRows, rolesLoading]);

  return (
    <>
      <DataTable {...fittedFrame(fit)} scroll="both" surface="card" frameClassName="max-h-full">
        <TableHeader className="[&_tr]:border-divider sticky top-0 z-10 bg-card">
          <TableRow>
            <TableHead style={fit.head(0)} {...stickyColumn("name")}>{t("roles.table.columnName")}</TableHead>
            <TableHead style={fit.head(1)}>{t("roles.table.columnUsers")}</TableHead>
            <TableHead style={fit.head(2)}>{tCommon("fields.status")}</TableHead>
            <TableHead style={fit.head(3)}>{t("roles.table.columnUpdated")}</TableHead>
            <TableHead style={fit.head(4)}/>
          </TableRow>
        </TableHeader>

        <TableBody>
          {rolesLoading && <RolesTableSkeleton rows={5}/>}

          {!rolesLoading &&
            hasRoles &&
            roleRows!.map((role) => (
              <TableRow
                key={role.id}
                className="group border-divider cursor-pointer hover:bg-subtle [&_td]:py-2"
                onClick={() => router.push(roleHref(role.id))}
              >
                <TableCell className="py-3" {...stickyColumn("name")}>
                  <Link
                    href={roleHref(role.id)}
                    className="text-primary font-medium no-underline hover:no-underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {role.name}
                  </Link>

                  <RoleKindBadge role={role} className="ml-2"/>
                </TableCell>

                <TableCell className="text-tertiary">
                  {role.userCount}
                </TableCell>

                <TableCell>
                  <StatusBadge status={role.archived ? "archived" : "active"}/>
                </TableCell>

                <TableCell className="text-tertiary">{formatDate(role.updatedAt, formatDisplayDate)}</TableCell>

                <TableCell onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-end">
                    <RolesTableRowActions
                      onRename={() => openRename(role)}
                      onDuplicate={() => openDuplicate(role)}
                      onDelete={() => openDelete(role)}
                      onArchive={() => {
                        setArchiveError(null);
                        setArchiveTarget({ id: role.id, name: role.name, userCount: role.userCount ?? 0 });
                      }}
                      onRestore={() => {
                        setRestoreError(null);
                        setRestoreTarget({ id: role.id, name: role.name });
                      }}
                      locked={mandatoryKind(role) !== null}
                      archived={role.archived}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}

          {!rolesLoading && !hasRoles && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={5}>
                <ListEmptyState
                  query={query}
                  archivedView={showArchived}
                  scene="policies"
                  title={t("roles.table.emptyTitle")}
                  description={t("roles.table.emptyDescription")}
                  archivedDescription={t("roles.table.archivedDescription")}
                  onCreate={onAddRole}
                  createLabel={t("roles.page.addRole")}
                  createAccess={{ resource: "ROLES.ROLE", action: "EDIT" }}
                />
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </DataTable>

      <UpsertRoleNameModal
        isOpen={nameModalOpen}
        isLoading={isSavingRoleName}
        errorMessage={saveRoleNameErrorMessage}
        mode={nameModalMode}
        initialName={initialNameForModal}
        initialDescription={nameModalRole?.description ?? ""}
        // The role being edited keeps its own name, so it must not collide with itself.
        takenNames={(allRoles ?? roleRows ?? [])
          .filter((role) => role.id !== nameModalRole?.id)
          .map((role) => role.name)}
        onCancelAction={closeNameModal}
        onConfirmAction={async (values) => {
          if (!nameModalRole) return;

          try {
            if (nameModalMode === "rename") {
              await onRenameRole?.(nameModalRole.id, { ...values, version: nameModalRole.version });
            } else {
              await onDuplicateRole?.(nameModalRole.id, values);
            }

            closeNameModal();
          } catch {
            // The error is surfaced inside the modal via errorMessage.
          }
        }}
      />

      <DeleteRoleModal
        isOpen={deleteOpen}
        isLoading={isDeletingRole}
        errorMessage={deleteRoleErrorMessage}
        roleName={deleteRole?.name}
        impact={deleteImpact.data}
        isImpactLoading={deleteImpact.isLoading}
        impactError={deleteImpact.error}
        onRequestCloseAction={closeDeleteModal}
        onConfirmAction={async () => {
          if (!deleteRole) return;

          try {
            await onDeleteRole?.(deleteRole.id);
            closeDeleteModal();
          } catch {
            // The error is surfaced inside the modal via errorMessage.
          }
        }}
      />

      <ConfirmActionModal
        isOpen={archiveTarget !== null}
        title={archiveTarget?.name ? t("roles.table.archiveTitle", { name: archiveTarget.name }) : t("roles.table.archiveTitleUnnamed")}
        description={
          archiveTarget && archiveTarget.userCount > 0
            ? t("roles.table.archiveHeld", { count: archiveTarget.userCount })
            : t("roles.table.archiveNobody")
        }
        confirmLabel={tCommon("actions.archive")}
        isLoading={archivePending}
        confirmDisabled={archiveImpact.isLoading || consequences.isLoading}
        errorMessage={archiveError}
        onConfirmAction={confirmArchive}
        onCancelAction={() => setArchiveTarget(null)}
      >
        {archiveImpact.isError && <p className="text-body text-secondary">{t("roles.table.archiveUnchecked")}</p>}
        {archiveImpact.data && <RoleImpactList impact={archiveImpact.data} mode="archive" />}
        <ArchiveConsequencesNotice
          automations={consequences.data?.automations}
          planned={consequences.data?.planned}
          isLoading={consequences.isLoading}
          isError={consequences.isError}
        />
      </ConfirmActionModal>

      <ConfirmActionModal
        isOpen={restoreTarget !== null}
        title={t("roles.table.restoreTitle", { name: restoreTarget?.name ?? "" })}
        description={t("roles.table.restoreBody")}
        confirmLabel={t("roles.table.unarchive")}
        isLoading={restorePending}
        confirmDisabled={restoreImpact.isLoading}
        errorMessage={restoreError}
        onConfirmAction={confirmRestore}
        onCancelAction={() => setRestoreTarget(null)}
      >
        <PausedRulesNotice
          rules={restoreImpact.data?.pausedRules}
          isLoading={restoreImpact.isLoading}
          isError={restoreImpact.isError}
        />
      </ConfirmActionModal>
    </>
  );
}

function formatDate(iso: string | null | undefined, formatDisplayDate: DateFormatter) {
  return iso ? formatDisplayDate(iso, { style: "medium" }) : "";
}
