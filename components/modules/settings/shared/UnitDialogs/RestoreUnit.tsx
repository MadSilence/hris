"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import {
  RestoreWithChildrenModal,
  useRestoreWithChildren,
} from "@/components/modules/settings/shared/RestoreWithChildrenModal";
import { useArchiveUnit, useRestoreUnit, useUnitRestoreImpact } from "@/components/modules/settings/shared/unitLifecycle";
import { showSuccess } from "@/lib/errors/errorToast";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { branchIds, type UnitKind, type UnitNode } from "./unitKind";

type Props = {
  kind: UnitKind;
  /** The unit whose Unarchive was pressed. */
  unit: UnitNode;
  /** The whole tree, flat: where it can go when its own parent is archived. */
  allUnits: UnitNode[];
  /** The restore is over, whichever way it went. */
  onFinished: () => void;
};

/** Mounted when Unarchive is pressed: restores at once, or asks first when there is something to choose or to say. */
export function RestoreUnit({ kind, unit, allUnits, onFinished }: Props) {
  const t = useTranslations("structure");
  const tCommon = useTranslations("common");
  const restoreUnit = useRestoreUnit(kind);
  const archiveUnit = useArchiveUnit(kind);
  const impact = useUnitRestoreImpact(kind, unit.id);
  const flow = useRestoreWithChildren({
    targetId: unit.id,
    impact: {
      items: impact.data?.archivedUnits,
      pausedRules: impact.data?.pausedRules,
      archivedParents: impact.data?.archivedParents,
      isFetching: impact.isFetching,
      isError: impact.isError,
      error: impact.error,
    },
    restore: async (id, restoreUnitIds, placement) => {
      await restoreUnit.mutateAsync({ id, restoreUnitIds, placement });
      const message = tCommon("unarchivedToast", { name: unit.name, parents: "none", flows: impact.data?.pausedRules?.length ?? 0 });
      // A unit moved on its way back would not return to where it was, so that is not offered as an undo.
      if (placement) return showSuccess(message);
      const inside = (impact.data?.archivedUnits ?? []).filter((one) => restoreUnitIds?.includes(one.id));
      showUndoToast({
        message,
        name: unit.name,
        onUndo: async () => {
          // One with something in use inside cannot be archived, so the deepest goes first.
          for (const one of [...inside].sort((a, b) => b.depth - a.depth)) await archiveUnit.mutateAsync({ id: one.id });
          await archiveUnit.mutateAsync({ id });
        },
      });
    },
    onFinished,
  });

  const parentOptions = useMemo(() => {
    const own = branchIds(unit);
    return allUnits
      .filter((node) => node.status !== "ARCHIVED" && !own.has(node.id))
      .map((node) => {
        const parent = allUnits.find((one) => one.id === node.parentId);
        return { id: node.id, name: parent ? `${node.name} (${parent.name})` : node.name };
      });
  }, [allUnits, unit]);

  if (!flow.isDialogOpen) return null;
  return (
    <RestoreWithChildrenModal
      isOpen
      title={t(`${kind}.container.unarchiveTitle`)}
      name={unit.name}
      childKind={kind === "departments" ? "subDepartments" : "subTeams"}
      items={flow.items}
      pausedRules={flow.pausedRules}
      archivedParents={flow.archivedParents}
      parentOptions={parentOptions}
      isLoading={flow.isPending}
      errorMessage={flow.errorMessage}
      onConfirmAction={(ids, placement) => void flow.confirm(ids, placement)}
      onCancelAction={flow.cancel}
    />
  );
}
