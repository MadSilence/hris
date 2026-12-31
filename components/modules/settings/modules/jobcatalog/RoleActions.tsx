"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Archive02Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { Icon } from "@/components/desact/icon";
import { useRestoreAsking } from "@/components/modules/archive";
import { UnarchiveButton } from "@/components/modules/settings/shared/ArchivedItems";
import { EndPlace } from "@/components/modules/settings/shared/EndPlace";
import { useArchiveUnit, useDeleteUnit } from "@/components/modules/settings/shared/unitLifecycle";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { canAccess } from "@/models/access";
import type { JobRole } from "@/models/job";
import { JOB_CATALOG_HREF } from "./catalogRows";
import { useActivateJobRole } from "./hooks/useJobCatalog";
import { useJobMoveTargets } from "./useJobMoveTargets";

/** What can be done with a role at all of its levels, on its own page. */
export const RoleActions: React.FC<{ role: JobRole }> = ({ role }) => {
  const t = useTranslations("structure.jobCatalog");
  const { access } = useAccess();
  const canEdit = canAccess({ access, resource: "JOBS.TITLE", action: "EDIT" });
  const canDelete = canAccess({ access, resource: "JOBS.TITLE", action: "MANAGE" });
  const activate = useActivateJobRole(role.id);
  const archive = useArchiveUnit("job-roles");
  const restore = useRestoreAsking({
    resource: "job-roles",
    restore: () => activate.mutateAsync(),
    undo: ({ id }) => archive.mutateAsync({ id }),
  });
  const [ending, setEnding] = React.useState<"archive" | "delete" | null>(null);
  const archivable = canEdit && !role.archived;
  if (!canEdit && !canDelete) return null;

  return (
    <>
      {(archivable || canDelete) && (
        <RowActionsMenu label={t("role.actions")} trigger="secondary">
          {archivable && (
            <RowAction icon={<Icon icon={Archive02Icon} size="sm" />} onClick={() => setEnding("archive")}>
              {t("menu.archiveJob")}
            </RowAction>
          )}
          {canDelete && (
            <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />} onClick={() => setEnding("delete")}>
              {t("menu.deleteJob")}
            </RowActionDestructive>
          )}
        </RowActionsMenu>
      )}
      {canEdit && role.archived && <UnarchiveButton busy={restore.isPending} onClick={() => void restore.start(role)} />}
      {ending && <EndRole role={role} ending={ending} canMove={canEdit} onClose={() => setEnding(null)} />}
      {restore.dialog}
    </>
  );
};

const EndRole: React.FC<{ role: JobRole; ending: "archive" | "delete"; canMove: boolean; onClose: () => void }> = ({
  role, ending, canMove, onClose,
}) => {
  const router = useRouter();
  const archive = useArchiveUnit("job-roles");
  const remove = useDeleteUnit("job-roles");
  const targets = useJobMoveTargets({ jobIds: role.positions.map((position) => position.id) });
  return (
    <EndPlace
      kind="job-roles"
      id={role.id}
      name={role.name}
      ending={ending}
      targets={targets}
      canMove={canMove}
      onEndAction={async () => {
        if (ending === "archive") {
          await archive.mutateAsync({ id: role.id });
          onClose();
        } else {
          await remove.mutateAsync({ id: role.id });
          router.push(JOB_CATALOG_HREF);
        }
      }}
      onCloseAction={onClose}
    />
  );
};
