"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Archive02Icon, ArchiveArrowUpIcon, Delete02Icon } from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { Icon } from "@/components/desact/icon";
import { useArchiveImpact, useRestoreAsking } from "@/components/modules/archive";
import { useAssignmentRulesImpact } from "@/components/modules/settings/shared/AssignmentRulesNotice";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { messageForError } from "@/lib/errors/errorMessages";
import { canAccess } from "@/models/access";
import type { JobRole } from "@/models/job";
import { JOB_CATALOG_HREF } from "./catalogRows";
import { CatalogImpactModal } from "./components/CatalogImpactModal";
import { useActivateJobRole, useArchiveJobRole, useDeleteJobRole } from "./hooks/useJobCatalog";

/** What can be done with a role at all of its levels, on its own page. */
export const RoleActions: React.FC<{ role: JobRole }> = ({ role }) => {
  const t = useTranslations("structure.jobCatalog.role");
  const tShared = useTranslations("structure.shared");
  const tCommon = useTranslations("common");
  const { access } = useAccess();
  const canEdit = canAccess({ access, resource: "JOBS.TITLE", action: "EDIT" });
  const canDelete = canAccess({ access, resource: "JOBS.TITLE", action: "MANAGE" });
  const activate = useActivateJobRole(role.id);
  const restore = useRestoreAsking({ resource: "job-roles", restore: () => activate.mutateAsync() });
  const [ending, setEnding] = React.useState<"archive" | "delete" | null>(null);
  if (!canEdit && !canDelete) return null;

  return (
    <>
      <RowActionsMenu label={t("actions")} trigger="secondary">
        {canEdit && (role.archived ? (
          <RowAction icon={<Icon icon={ArchiveArrowUpIcon} size="sm" />} onClick={() => void restore.start(role)}>
            {tShared("unarchive")}
          </RowAction>
        ) : (
          <RowAction icon={<Icon icon={Archive02Icon} size="sm" />} onClick={() => setEnding("archive")}>
            {tCommon("actions.archive")}
          </RowAction>
        ))}
        {canDelete && (
          <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />} onClick={() => setEnding("delete")}>
            {tCommon("actions.delete")}
          </RowActionDestructive>
        )}
      </RowActionsMenu>
      {ending && <EndRole role={role} action={ending} onClose={() => setEnding(null)} />}
      {restore.dialog}
    </>
  );
};

const EndRole: React.FC<{ role: JobRole; action: "archive" | "delete"; onClose: () => void }> = ({ role, action, onClose }) => {
  const router = useRouter();
  const archiving = action === "archive";
  const archive = useArchiveJobRole(role.id);
  const remove = useDeleteJobRole();
  const run = archiving ? archive : remove;
  const archiveImpact = useArchiveImpact("job-roles", role.id, archiving);
  const deleteImpact = useAssignmentRulesImpact("job-roles", role.id, !archiving);
  const impact = archiving ? archiveImpact : deleteImpact;
  return (
    <CatalogImpactModal
      isOpen
      isLoading={run.isPending}
      action={action}
      entityLabel="job"
      entityName={role.name}
      affectedPeople={role.people}
      assignmentRuleCount={deleteImpact.data?.assignmentRuleCount}
      automations={impact.data?.automations}
      planned={archiveImpact.data?.planned}
      isImpactLoading={impact.isLoading}
      isImpactError={impact.isError}
      errorMessage={run.error ? messageForError(run.error) : null}
      onConfirmAction={() => {
        if (archiving) archive.mutate(undefined, { onSuccess: onClose });
        else remove.mutate(role.id, { onSuccess: () => router.push(JOB_CATALOG_HREF) });
      }}
      onRequestCloseAction={onClose}
    />
  );
};
