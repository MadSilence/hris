"use client";

import { useTranslations } from "next-intl";
import { Archive02Icon, ArchiveArrowUpIcon, Copy01Icon, Delete02Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { useCanAccess } from "@/components/auth/useAccess";

export interface RolesTableRowActionsProps {
  onRename: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onArchive: () => void;
  onRestore: () => void;
  // A mandatory role (System Owner, Admin, Default User, Manager) cannot be renamed, archived or deleted.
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
  // A locked role offers only what works on it: no greyed Rename, Archive or Delete.
  const rename = canEdit && !locked;
  const duplicate = canEdit;
  // Archiving and restoring take a role from people or offer it again: the same right as deleting.
  const restore = canManage && archived;
  const archive = canManage && !archived && !locked;
  const remove = canManage && !locked;
  // With no item permitted the kebab would open an empty menu, so there is none.
  if (!rename && !duplicate && !restore && !archive && !remove) return null;
  return (
    <RowActionsMenu label={t("roles.table.rowActions")}>
      {rename && (
        <RowAction icon={<Icon icon={PencilEdit02Icon} size="sm" />} onClick={onRename}>
          {tCommon("actions.rename")}
        </RowAction>
      )}
      {duplicate && (
        <RowAction icon={<Icon icon={Copy01Icon} size="sm" />} onClick={onDuplicate}>
          {tCommon("actions.duplicate")}
        </RowAction>
      )}
      {restore && (
        <RowAction icon={<Icon icon={ArchiveArrowUpIcon} size="sm" />} onClick={onRestore}>
          {t("roles.table.unarchive")}
        </RowAction>
      )}
      {archive && (
        <RowAction icon={<Icon icon={Archive02Icon} size="sm" />} onClick={onArchive}>
          {tCommon("actions.archive")}
        </RowAction>
      )}
      {remove && (
        <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />} onClick={onDelete}>
          {tCommon("actions.delete")}
        </RowActionDestructive>
      )}
    </RowActionsMenu>
  );
}
