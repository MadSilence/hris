"use client";

import { FC, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon, Archive02Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/desact/alert-dialog";
import { InlineAlert } from "@/components/desact/alert";
import { ArchiveConsequencesNotice } from "@/components/modules/archive";
import type { PlannedMove } from "@/models/archive";
import { AssignmentRulesNotice } from "@/components/modules/settings/shared/AssignmentRulesNotice";

export type CatalogImpactAction = "archive" | "delete";

/** What is being archived or deleted — it picks the sentences. */
export type CatalogImpactEntity = "job" | "job family";

const ENTITY = { job: "job", "job family": "family" } as const;

type Props = {
  isOpen: boolean;
  isLoading: boolean;
  action: CatalogImpactAction;
  entityLabel: CatalogImpactEntity;
  entityName: string;
  /** How many people currently hold this position (or any position in this family). */
  affectedPeople: number;
  /** Positions that go with a family. Omitted for a single job. */
  affectedJobs?: number;
  /** Assignment rules a delete removes; unknown until its impact has loaded. */
  assignmentRuleCount?: number;
  /** Live flows it pauses, by name. */
  automations?: string[];
  /** Planned changes an archive cancels. */
  planned?: PlannedMove[];
  /** What it takes is still being asked; the confirm button waits for it. */
  isImpactLoading?: boolean;
  isImpactError?: boolean;
  errorMessage?: string | null;
  onConfirmAction: () => void;
  onRequestCloseAction: () => void;
};

/**
 * Deleting takes the position away from everyone holding it, and re-creating the row does not give it back; archiving
 * leaves it theirs. So the dialog leads with how many people hold it and which of the two happens to them.
 */
export const CatalogImpactModal: FC<Props> = ({
  isOpen,
  isLoading,
  action,
  entityLabel,
  entityName,
  affectedPeople,
  affectedJobs,
  assignmentRuleCount,
  automations,
  planned,
  isImpactLoading = false,
  isImpactError = false,
  errorMessage,
  onConfirmAction,
  onRequestCloseAction,
}) => {
  const t = useTranslations("structure.jobCatalog");
  const tCommon = useTranslations("common");
  const isDelete = action === "delete";
  const actionIcon = isDelete ? Delete02Icon : Archive02Icon;
  const entity = ENTITY[entityLabel];
  const strong = (chunks: ReactNode) => <strong>{chunks}</strong>;

  const title = t(`impact.${entity}.${isDelete ? "deleteTitle" : "archiveTitle"}`);
  const confirmLabel = title;

  const lead: ReactNode = t.rich(`impact.${entity}.${isDelete ? "deleteLead" : "archiveLead"}`, {
    name: entityName,
    b: strong,
  });

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isLoading) onRequestCloseAction();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-3 text-left">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-popover ${
                "bg-mist text-secondary"
              }`}
            >
              <Icon icon={actionIcon} />
            </span>
            <div className="space-y-1">
              <AlertDialogTitle>{title}</AlertDialogTitle>
              <AlertDialogDescription>{lead}</AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>

        <div className="rounded-card border border-divider bg-mist p-4">
          <div className="flex items-start gap-3">
            <Icon icon={Alert02Icon} className="mt-0.5 shrink-0 text-secondary" />

            <div>
              <h4 className="mb-1 font-medium text-primary">{t("impact.warning")}</h4>

              <div className="space-y-1 text-body text-secondary">
                {affectedJobs !== undefined && affectedJobs > 0 && (
                  <p>
                    {t.rich(isDelete ? "impact.jobsDeleted" : "impact.jobsArchived", {
                      count: affectedJobs,
                      b: strong,
                    })}
                  </p>
                )}

                {affectedPeople > 0 ? (
                  <p>{t.rich(isDelete ? "impact.peopleLose" : "impact.peopleKeep", { count: affectedPeople, b: strong })}</p>
                ) : (
                  <p>{t("impact.nobody")}</p>
                )}

                {isDelete ? (
                  <AssignmentRulesNotice
                    count={assignmentRuleCount}
                    automations={automations}
                    isLoading={isImpactLoading}
                    isError={isImpactError}
                    className="m-0"
                  />
                ) : (
                  <ArchiveConsequencesNotice
                    automations={automations}
                    planned={planned}
                    isLoading={isImpactLoading}
                    isError={isImpactError}
                  />
                )}

                {isDelete && affectedPeople > 0 && <p>{t("impact.history")}</p>}
              </div>
            </div>
          </div>
        </div>

        {errorMessage && (
          <InlineAlert tone="declined">
            {errorMessage}
          </InlineAlert>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>{tCommon("actions.cancel")}</AlertDialogCancel>

          <AlertDialogAction
            disabled={isLoading || isImpactLoading}
            onClick={(e) => {
              // Confirming keeps the dialog open until the mutation settles, so a server-side
              // failure has somewhere to render.
              e.preventDefault();
              onConfirmAction();
            }}
            destructive={isDelete}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
