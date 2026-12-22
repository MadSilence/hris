"use client";

import { useTranslations } from "next-intl";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { messageForError } from "@/lib/errors/errorMessages";
import { ArchiveConsequencesNotice, useUnitArchiveImpact } from "@/components/modules/archive";
import { UnitChoice } from "./UnitChoice";
import type { UnitKind, UnitNode } from "./unitKind";
import { useArchiveUnit } from "./useUnitMutations";
import { useUnitChoices } from "./useUnitChoices";

type Props = {
  kind: UnitKind;
  unit: UnitNode;
  /** The whole tree, flat: the parent people can move to is found in it. */
  allUnits: UnitNode[];
  onClose: () => void;
  onArchived: () => void;
};

export function ArchiveUnitModal({ kind, unit, allUnits, onClose, onArchived }: Props) {
  const t = useTranslations("structure");
  const tCommon = useTranslations("common");
  const archiveUnit = useArchiveUnit(kind);
  const impact = useUnitArchiveImpact(kind, unit.id);
  const choices = useUnitChoices<"PROMOTE" | "ARCHIVE_CASCADE">(unit, allUnits, "ARCHIVE_CASCADE", "ARCHIVE_CASCADE");
  const { parent } = choices;
  const effects = choices.cascading ? impact.data?.branch ?? impact.data : impact.data;

  const confirm = async () => {
    try {
      await archiveUnit.mutateAsync({
        id: unit.id,
        childrenStrategy: choices.hasChildren ? choices.childrenStrategy : "PROMOTE",
        ...choices.payload,
      });
    } catch {
      // The refusal stays in the dialog, read from the mutation.
      return;
    }
    onArchived();
    onClose();
  };

  return (
    <ConfirmActionModal
      isOpen
      title={t(`${kind}.archive.title`, { name: unit.name })}
      description={t(`${kind}.archive.intro`)}
      confirmLabel={tCommon("actions.archive")}
      isLoading={archiveUnit.isPending}
      confirmDisabled={impact.isLoading}
      errorMessage={archiveUnit.isError ? messageForError(archiveUnit.error) : null}
      onConfirmAction={confirm}
      onCancelAction={onClose}
    >
      <div className="space-y-5 text-body text-secondary">
        <ArchiveConsequencesNotice
          automations={effects?.automations}
          planned={effects?.planned}
          isLoading={impact.isLoading}
          isError={impact.isError}
        />

        {choices.hasChildren && (
          <UnitChoice
            label={t("departments.labels.subUnits")}
            value={choices.childrenStrategy}
            onChange={choices.setChildrenStrategy}
            options={[
              { value: "ARCHIVE_CASCADE", label: t("departments.archive.archiveAllSub") },
              { value: "PROMOTE", label: t("departments.archive.promoteAllSub") },
            ]}
          />
        )}

        {choices.hasMembers && (
          <UnitChoice
            label={t("shared.members")}
            value={choices.membersStrategy}
            onChange={choices.setMembers}
            options={[
              { value: "UNASSIGN", label: t(`${kind}.archive.unassignMembers`) },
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
              { value: "UNASSIGN", label: t("departments.archive.unassignSubMembers") },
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
