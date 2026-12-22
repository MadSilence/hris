"use client";

import { useTranslations } from "next-intl";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { messageForError } from "@/lib/errors/errorMessages";
import {
  AssignmentRulesNotice,
  branchImpact,
  useAssignmentRulesImpact,
} from "@/components/modules/settings/shared/AssignmentRulesNotice";
import { UnitChoice } from "./UnitChoice";
import type { UnitKind, UnitNode } from "./unitKind";
import { useDeleteUnit } from "./useUnitMutations";
import { useUnitChoices } from "./useUnitChoices";

type Props = {
  kind: UnitKind;
  unit: UnitNode;
  /** The whole tree, flat: the parent people can move to is found in it. */
  allUnits: UnitNode[];
  onClose: () => void;
  onDeleted: () => void;
};

export function DeleteUnitModal({ kind, unit, allUnits, onClose, onDeleted }: Props) {
  const t = useTranslations("structure");
  const tCommon = useTranslations("common");
  const deleteUnit = useDeleteUnit(kind);
  const impact = useAssignmentRulesImpact(kind, unit.id, true);
  const choices = useUnitChoices<"PROMOTE" | "DELETE_CASCADE">(unit, allUnits, "PROMOTE", "DELETE_CASCADE");
  const { parent } = choices;

  const confirm = async () => {
    try {
      await deleteUnit.mutateAsync({
        id: unit.id,
        childrenStrategy: choices.childrenStrategy,
        ...choices.payload,
      });
    } catch {
      // The refusal stays in the dialog, read from the mutation.
      return;
    }
    onDeleted();
    onClose();
  };

  return (
    <ConfirmActionModal
      isOpen
      title={t(`${kind}.delete.title`, { name: unit.name })}
      description={t(`${kind}.delete.intro`)}
      confirmLabel={tCommon("actions.delete")}
      destructive
      isLoading={deleteUnit.isPending}
      confirmDisabled={impact.isLoading}
      errorMessage={deleteUnit.isError ? messageForError(deleteUnit.error) : null}
      onConfirmAction={confirm}
      onCancelAction={onClose}
    >
      <div className="space-y-5 text-body text-secondary">
        <AssignmentRulesNotice
          {...branchImpact(impact.data, choices.cascading)}
          isLoading={impact.isLoading}
          isError={impact.isError}
          className="m-0"
        />

        {choices.hasChildren && (
          <UnitChoice
            label={t("departments.labels.subUnits")}
            value={choices.childrenStrategy}
            onChange={choices.setChildrenStrategy}
            options={[
              { value: "PROMOTE", label: t("shared.promoteToParent") },
              { value: "DELETE_CASCADE", label: t("departments.delete.deleteAllSub") },
            ]}
          />
        )}

        {choices.hasMembers && (
          <UnitChoice
            label={t("shared.members")}
            value={choices.membersStrategy}
            onChange={choices.setMembers}
            options={[
              { value: "UNASSIGN", label: t(`${kind}.delete.unassign`) },
              ...(parent
                ? [{ value: "MOVE_TO" as const, label: t("shared.promoteToParentNamed", { parent: parent.name }) }]
                : []),
            ]}
          />
        )}

        {choices.asksSubMembers && (
          <UnitChoice
            label={t("departments.labels.subMembers")}
            value={choices.subMembersStrategy}
            onChange={choices.setSubMembers}
            options={[
              { value: "UNASSIGN", label: t("departments.delete.unassignSub") },
              ...(parent
                ? [{ value: "MOVE_TO" as const, label: t("departments.labels.promoteSubMembers", { parent: parent.name }) }]
                : []),
            ]}
          />
        )}
      </div>
    </ConfirmActionModal>
  );
}
