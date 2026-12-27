"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Archive02Icon, Delete02Icon, Download01Icon } from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { Icon } from "@/components/desact/icon";
import { UnarchiveButton } from "@/components/modules/settings/shared/ArchivedItems";
import { EndPlace } from "@/components/modules/settings/shared/EndPlace";
import { ExportOrgTreeModal, type ExportOrgTreeNode } from "@/components/modules/settings/shared/ExportOrgTreeModal";
import {
  branchIds,
  RestoreUnit,
  type UnitKind,
  type UnitNode,
} from "@/components/modules/settings/shared/UnitDialogs";
import { useArchiveUnit, useDeleteUnit } from "@/components/modules/settings/shared/unitLifecycle";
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
  const archived = unit.status === "ARCHIVED";
  if (!canEdit && !canDelete) return null;

  return (
    <>
      <RowActionsMenu label={t(`${kind}.details.actions`)} trigger="secondary">
        {canEdit && (
          <RowAction icon={<Icon icon={Download01Icon} size="sm" />} onClick={() => setOpen("export")}>
            {tCommon("actions.export")}
          </RowAction>
        )}
        {canEdit && !archived && (
          <RowAction icon={<Icon icon={Archive02Icon} size="sm" />} onClick={() => setOpen("archive")}>
            {t(`${kind}.menu.archive`)}
          </RowAction>
        )}
        {canDelete && (
          <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />} onClick={() => setOpen("delete")}>
            {t(`${kind}.menu.delete`)}
          </RowActionDestructive>
        )}
      </RowActionsMenu>
      {canEdit && archived && <UnarchiveButton busy={open === "restore"} onClick={() => setOpen("restore")} />}
      {open === "archive" && <EndUnit kind={kind} unit={unit} all={all} ending="archive" canMove={canEdit} onClose={close} onEnded={close} />}
      {open === "restore" && <RestoreUnit kind={kind} unit={unit} allUnits={all} onFinished={close} />}
      {open === "delete" && (
        <EndUnit
          kind={kind}
          unit={unit}
          all={all}
          ending="delete"
          canMove={canEdit}
          onClose={close}
          onEnded={() => router.push(listHref)}
        />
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

const EndUnit: React.FC<{
  kind: UnitKind;
  unit: UnitNode;
  all: UnitNode[];
  ending: "archive" | "delete";
  canMove: boolean;
  onClose: () => void;
  onEnded: () => void;
}> = ({ kind, unit, all, ending, canMove, onClose, onEnded }) => {
  const archive = useArchiveUnit(kind);
  const remove = useDeleteUnit(kind);
  const options = React.useMemo(() => {
    const byId = new Map(all.map((one) => [one.id, one]));
    const own = branchIds(unit);
    // Two departments may share a name: the ones above tell them apart.
    const above = (one: UnitNode): string[] => {
      const parent = one.parentId ? byId.get(one.parentId) : undefined;
      return parent ? [...above(parent), parent.name] : [];
    };
    return all
      .filter((one) => one.status !== "ARCHIVED" && !own.has(one.id))
      .map((one) => ({ value: one.id, label: one.name, hint: above(one).join(" › ") || undefined }));
  }, [all, unit]);

  return (
    <EndPlace
      kind={kind}
      id={unit.id}
      name={unit.name}
      ending={ending}
      targets={{ options }}
      canMove={canMove}
      onEndAction={async () => {
        await (ending === "archive" ? archive : remove).mutateAsync({ id: unit.id });
        onEnded();
      }}
      onCloseAction={onClose}
    />
  );
};
