"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { Archive02Icon, ArchiveArrowUpIcon, Copy01Icon, Delete02Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { useCanAccess } from "@/components/auth/useAccess";

export interface RolesTableRowActionsProps {
  onRename: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onArchive: () => void;
  onRestore: () => void;
  // The three mandatory roles (System Owner, Admin, Default User) can't be renamed, archived or deleted.
  locked?: boolean;
  archived?: boolean;
}

export default function RolesTableRowActions({
  onRename,
  onDuplicate,
  onDelete,
  onArchive,
  onRestore,
  locked = false,
  archived = false,
}: RolesTableRowActionsProps) {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const canEdit = useCanAccess("ROLES.ROLE", "EDIT");
  const canManage = useCanAccess("ROLES.ROLE", "MANAGE");
  // With no item permitted the kebab would open an empty menu, so there is none.
  if (!canEdit && !(canManage && !locked)) return null;
  // A locked (system) role offers only what works on it: no greyed Rename, Archive or Delete.
  return (
    <RowActionsMenu label={t("roles.table.rowActions")}>
      <PermissionGate resource="ROLES.ROLE" action="EDIT">
        {!locked && (
          <RowAction icon={<Icon icon={PencilEdit02Icon} size="sm" />} onClick={onRename}>
            {tCommon("actions.rename")}
          </RowAction>
        )}

        <RowAction icon={<Icon icon={Copy01Icon} size="sm" />} onClick={onDuplicate}>
          {tCommon("actions.duplicate")}
        </RowAction>

        {archived ? (
          <RowAction icon={<Icon icon={ArchiveArrowUpIcon} size="sm" />} onClick={onRestore}>
            {t("roles.table.unarchive")}
          </RowAction>
        ) : !locked ? (
          <RowAction icon={<Icon icon={Archive02Icon} size="sm" />} onClick={onArchive}>
            {tCommon("actions.archive")}
          </RowAction>
        ) : null}
      </PermissionGate>

      {!locked && (
        <PermissionGate resource="ROLES.ROLE" action="MANAGE">
          <RowActionDestructive
            icon={<Icon icon={Delete02Icon} size="sm" />}
            onClick={onDelete}
          >
            {tCommon("actions.delete")}
          </RowActionDestructive>
        </PermissionGate>
      )}
    </RowActionsMenu>
  );
}
