"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArchiveConsequencesNotice } from "@/components/modules/archive";
import { AssignmentRulesNotice } from "@/components/modules/settings/shared/AssignmentRulesNotice";
import { SettingsField } from "@/components/ui/SettingsSheet";
import { Combobox, type ComboboxOption } from "@/components/ui/Combobox";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import type { PlacementKind } from "@/models/placement";
import { useMovePeople, usePlaceImpact, type PlaceEnding } from "./useEndPlace";

/** Where its people can go. The caller leaves out the place itself and what is inside it. */
export type MoveTargets = { options: ComboboxOption[]; isLoading?: boolean; isError?: boolean };

type Props = {
  kind: PlacementKind;
  id: string;
  name: string;
  ending: PlaceEnding;
  targets: MoveTargets;
  /** Deleting and moving people are different rights: without this one the window only says who is inside. */
  canMove: boolean;
  /** What else this archive takes, under the question. */
  archiveNote?: string;
  /** Only for a family: how many jobs go with it. */
  jobs?: number;
  /** Archives or deletes it; rejects with what the reader is told. */
  onEndAction: () => Promise<unknown>;
  onCloseAction: () => void;
};

const NOWHERE = "none";

/**
 * Archive or delete, for everything people belong to. Somebody inside: the window says who and offers to move them out,
 * and once they are moved it asks the question. Mounted while it is open.
 */
export const EndPlace: React.FC<Props> = ({
  kind, id, name, ending, targets, canMove, archiveNote, jobs, onEndAction, onCloseAction,
}) => {
  const t = useTranslations("structure.shared.ending");
  const tCommon = useTranslations("common");
  const fieldId = React.useId();
  const impact = usePlaceImpact(kind, id, ending);
  const move = useMovePeople();
  const [moving, setMoving] = React.useState(false);
  const [target, setTarget] = React.useState<string | null>(null);
  const [unpicked, setUnpicked] = React.useState(false);
  const { people = 0, notStarted = 0, departments = 0 } = impact.data ?? {};
  const occupied = people > 0 || departments > 0;
  const archiving = ending === "archive";

  if (moving) {
    const nowhere = target === NOWHERE;
    const isJob = kind === "job-roles" || kind === "job-family";
    const hint = departments > 0
      ? t(nowhere ? "departmentsRise" : "departmentsFollow", { count: departments })
      : isJob && target && !nowhere ? t("levelsKept", { job: targets.options.find((one) => one.value === target)?.label ?? "" }) : undefined;
    return (
      <ConfirmActionModal
        isOpen
        title={t("moveTitle", { people, departments, name })}
        description={t(archiving ? "thenArchive" : "thenDelete", { name })}
        confirmLabel={t("move")}
        busyLabel={t("moving")}
        onRunAction={async () => {
          if (!target) {
            setUnpicked(true);
            return null;
          }
          try {
            await move.mutateAsync({ kind, id, targetId: target === NOWHERE ? null : target });
          } catch (error) {
            return messageForError(error);
          }
          // Only sub-departments may have moved, and those are nobody's count.
          if (people > 0) {
            showSuccess(target === NOWHERE
              ? t(`movedNowhere.${kind}`, { count: people, name })
              : t("moved", { count: people, place: targets.options.find((one) => one.value === target)?.label ?? "" }));
          }
          await impact.refetch();
          setMoving(false);
          return null;
        }}
        onCancelAction={onCloseAction}
      >
        <SettingsField
          label={t("moveTo")}
          quietLabel
          htmlFor={fieldId}
          hint={hint}
          error={unpicked && !target ? t(`pick.${kind}`) : null}
        >
          <Combobox
            id={fieldId}
            options={[...targets.options, { value: NOWHERE, label: t(`none.${kind}`), special: true }]}
            value={target}
            onChange={setTarget}
            placeholder={t(`find.${kind}`)}
            findLabel={t(`find.${kind}`)}
            emptyLabel={targets.isLoading ? tCommon("states.loading") : targets.isError ? t("targetsUnread") : undefined}
            invalid={unpicked && !target}
          />
        </SettingsField>
      </ConfirmActionModal>
    );
  }

  if (occupied) {
    return (
      <ConfirmActionModal
        isOpen
        title={t(archiving ? "cantArchive" : "cantDelete", { name })}
        description={t(`inside.${kind}`, {
          who: t("who", { working: people - notStarted, waiting: notStarted }), people, departments,
        })}
        cancelLabel={tCommon("actions.close")}
        confirmLabel={t("movePeople")}
        confirmHidden={!canMove}
        onConfirmAction={() => setMoving(true)}
        onCancelAction={onCloseAction}
      />
    );
  }

  const inactive = impact.data?.inactive ?? 0;
  return (
    <ConfirmActionModal
      isOpen
      title={t(archiving ? "archiveTitle" : "deleteTitle", { name })}
      description={impact.isLoading ? t("checking") : (
        <>
          <p>{t(archiving ? "archiveText" : kind === "job-roles" ? "deleteJobText" : "deleteText", { jobs: jobs ?? 0 })}</p>
          {archiving && archiveNote && <p>{archiveNote}</p>}
          {!archiving && inactive > 0 && <p>{t("inactiveLose", { count: inactive })}</p>}
        </>
      )}
      confirmLabel={tCommon(archiving ? "actions.archive" : "actions.delete")}
      destructive={!archiving}
      confirmDisabled={impact.isLoading}
      onRunAction={async () => {
        try {
          await onEndAction();
          if (!archiving) showSuccess(tCommon("deletedToast", { name }));
          return null;
        } catch (error) {
          // Somebody may have come in meanwhile: then the window says so itself.
          const now = await impact.refetch();
          return now.data && now.data.people + now.data.departments > 0 ? null : messageForError(error);
        }
      }}
      onCancelAction={onCloseAction}
    >
      {impact.isLoading ? null : archiving ? (
        <ArchiveConsequencesNotice
          planned={impact.data?.planned}
          isLoading={false}
          isError={impact.isError}
        />
      ) : (
        <AssignmentRulesNotice
          count={impact.data?.assignmentRuleCount}
          isLoading={false}
          isError={impact.isError}
          className="m-0 text-body text-secondary"
        />
      )}
    </ConfirmActionModal>
  );
};
