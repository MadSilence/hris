"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Archive02Icon, ArchiveArrowUpIcon, Delete02Icon, Download01Icon } from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { Icon } from "@/components/desact/icon";
import { ExportOrgTreeModal, type ExportOrgTreeNode } from "@/components/modules/settings/shared/ExportOrgTreeModal";
import {
  ArchiveUnitModal,
  DeleteUnitModal,
  RestoreUnit,
  type UnitKind,
  type UnitNode,
} from "@/components/modules/settings/shared/UnitDialogs";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { canAccess } from "@/models/access";

/** What can be done with the whole of a department or a team, on its own page. */
export const UnitActions: React.FC<{
  kind: UnitKind;
  unit: UnitNode;
  /** The whole tree, flat. */
  all: UnitNode[];
  exported: ExportOrgTreeNode;
  /** Where a deleted unit leaves the reader. */
  listHref: string;
}> = ({ kind, unit, all, exported, listHref }) => {
  const t = useTranslations("structure");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const { access } = useAccess();
  const resource = kind === "departments" ? "ORG.DEPARTMENT" : "ORG.TEAM";
  const canEdit = canAccess({ access, resource, action: "EDIT" });
  const canDelete = canAccess({ access, resource, action: "MANAGE" });
  const [open, setOpen] = React.useState<"export" | "archive" | "restore" | "delete" | null>(null);
  const close = () => setOpen(null);
  if (!canEdit && !canDelete) return null;

  return (
    <>
      <RowActionsMenu label={t(`${kind}.details.actions`)} trigger="secondary">
        {canEdit && (
          <RowAction icon={<Icon icon={Download01Icon} size="sm" />} onClick={() => setOpen("export")}>
            {tCommon("actions.export")}
          </RowAction>
        )}
        {canEdit && (unit.status === "ARCHIVED" ? (
          <RowAction icon={<Icon icon={ArchiveArrowUpIcon} size="sm" />} onClick={() => setOpen("restore")}>
            {t("shared.unarchive")}
          </RowAction>
        ) : (
          <RowAction icon={<Icon icon={Archive02Icon} size="sm" />} onClick={() => setOpen("archive")}>
            {tCommon("actions.archive")}
          </RowAction>
        ))}
        {canDelete && (
          <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />} onClick={() => setOpen("delete")}>
            {tCommon("actions.delete")}
          </RowActionDestructive>
        )}
      </RowActionsMenu>
      {open === "archive" && <ArchiveUnitModal kind={kind} unit={unit} allUnits={all} onClose={close} onArchived={close} />}
      {open === "restore" && <RestoreUnit kind={kind} unit={unit} allUnits={all} onFinished={close} />}
      {open === "delete" && (
        <DeleteUnitModal kind={kind} unit={unit} allUnits={all} onClose={close} onDeleted={() => router.push(listHref)} />
      )}
      <ExportOrgTreeModal
        isOpen={open === "export"}
        onClose={close}
        kind={kind === "departments" ? "department" : "team"}
        nodes={[exported]}
        defaultNodeId={unit.id}
        buildExportUrl={(id) => `/api/${kind}/${id}/export`}
      />
    </>
  );
};
