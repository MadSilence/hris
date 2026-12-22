"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Archive02Icon, ArchiveArrowUpIcon, Delete02Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { FormError } from "@/components/feedback/FormError";
import { useArchiveImpact } from "@/components/modules/archive";
import { useAssignmentRulesImpact } from "@/components/modules/settings/shared/AssignmentRulesNotice";
import {
  RestoreWithChildrenModal,
  useRestoreWithChildren,
  type RestoreChild,
} from "@/components/modules/settings/shared/RestoreWithChildrenModal";
import { SettingsField } from "@/components/modules/settings/shared/SettingsSheet";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import { canAccess } from "@/models/access";
import type { JobFamily, JobFamilyRestoreImpact } from "@/models/job";
import { CatalogImpactModal } from "./components/CatalogImpactModal";
import {
  useActivateJobFamily,
  useArchiveJobFamily,
  useDeleteJobFamily,
  useJobFamilyRestoreImpact,
  useRenameJobFamily,
} from "./hooks/useJobCatalog";

const roleCount = (jobs: { name: string }[]) => new Set(jobs.map((job) => job.name.toLowerCase())).size;

/** A role comes back whole, so its positions are offered as one row, named by the first of them. */
const rolesToRestore = (jobs: JobFamilyRestoreImpact["archivedJobs"]) => {
  const roles = new Map<string, { row: RestoreChild; ids: string[] }>();
  for (const job of jobs) {
    const key = job.name.toLowerCase();
    const role = roles.get(key);
    if (role) {
      role.ids.push(job.id);
      role.row.archivedWithParent ||= job.archivedWithFamily;
    } else {
      roles.set(key, {
        ids: [job.id],
        row: {
          id: job.id,
          name: job.name,
          parentId: null,
          depth: 1,
          archivedAt: job.archivedAt,
          archivedWithParent: job.archivedWithFamily,
        },
      });
    }
  }
  return [...roles.values()];
};

/** What can be done with a family as a whole. */
export const FamilyActions: React.FC<{ family: JobFamily }> = ({ family }) => {
  const t = useTranslations("structure.jobCatalog.family");
  const tShared = useTranslations("structure.shared");
  const tCommon = useTranslations("common");
  const { access } = useAccess();
  const canEdit = canAccess({ access, resource: "JOBS.FAMILY", action: "EDIT" });
  const canDelete = canAccess({ access, resource: "JOBS.FAMILY", action: "MANAGE" });
  const [open, setOpen] = React.useState<"rename" | "archive" | "restore" | "delete" | null>(null);
  const close = () => setOpen(null);
  if (!canEdit && !canDelete) return null;

  return (
    <>
      <RowActionsMenu label={t("actions", { name: family.name })}>
        {canEdit && !family.archived && (
          <RowAction icon={<Icon icon={PencilEdit02Icon} size="sm" />} onClick={() => setOpen("rename")}>
            {t("rename")}
          </RowAction>
        )}
        {canEdit && (family.archived ? (
          <RowAction icon={<Icon icon={ArchiveArrowUpIcon} size="sm" />} onClick={() => setOpen("restore")}>
            {tShared("unarchive")}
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
      {open === "rename" && <RenameFamily family={family} onClose={close} />}
      {(open === "archive" || open === "delete") && <EndFamily family={family} action={open} onClose={close} />}
      {open === "restore" && <RestoreFamily family={family} onFinished={close} />}
    </>
  );
};

const RenameFamily: React.FC<{ family: JobFamily; onClose: () => void }> = ({ family, onClose }) => {
  const t = useTranslations("structure.jobCatalog.family");
  const tShared = useTranslations("structure.shared");
  const tCommon = useTranslations("common");
  const id = React.useId();
  const rename = useRenameJobFamily();
  const [name, setName] = React.useState(family.name);
  // The version of the name on the screen: a refetch behind the dialog must not move it.
  const [version] = React.useState(family.version);
  const empty = !name.trim();

  return (
    <Dialog open onOpenChange={(open) => !open && !rename.isPending && onClose()}>
      <DialogContent aria-describedby={undefined}>
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            if (empty || rename.isPending) return;
            rename.mutate(
              { id: family.id, name: name.trim(), version },
              { onSuccess: () => { showSuccess(t("renamed")); onClose(); } },
            );
          }}
        >
          <DialogHeader><DialogTitle>{t("renameTitle")}</DialogTitle></DialogHeader>
          <SettingsField label={tCommon("fields.name")} htmlFor={id} error={empty ? tShared("nameRequired") : null} required>
            <Input
              id={id}
              autoFocus
              value={name}
              maxLength={255}
              aria-invalid={empty || undefined}
              disabled={rename.isPending}
              onChange={(event) => setName(event.target.value)}
            />
          </SettingsField>
          <FormError message={rename.error ? messageForError(rename.error) : null} />
          <DialogFooter>
            <DialogCancel type="button" variant="secondary" disabled={rename.isPending} onClick={onClose}>
              {tCommon("actions.cancel")}
            </DialogCancel>
            <Button type="submit" loading={rename.isPending}>{tCommon("actions.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const EndFamily: React.FC<{ family: JobFamily; action: "archive" | "delete"; onClose: () => void }> = ({ family, action, onClose }) => {
  const archiving = action === "archive";
  const archive = useArchiveJobFamily();
  const remove = useDeleteJobFamily();
  const run = archiving ? archive : remove;
  const archiveImpact = useArchiveImpact("job-family", family.id, archiving);
  const deleteImpact = useAssignmentRulesImpact("job-family", family.id, !archiving);
  const impact = archiving ? archiveImpact : deleteImpact;
  return (
    <CatalogImpactModal
      isOpen
      isLoading={run.isPending}
      action={action}
      entityLabel="job family"
      entityName={family.name}
      affectedPeople={family.assignedUsersCount}
      affectedJobs={roleCount(archiving ? family.jobs.filter((job) => !job.archived) : family.jobs)}
      assignmentRuleCount={deleteImpact.data?.assignmentRuleCount}
      automations={impact.data?.automations}
      planned={archiveImpact.data?.planned}
      isImpactLoading={impact.isLoading}
      isImpactError={impact.isError}
      errorMessage={run.error ? messageForError(run.error) : null}
      onConfirmAction={() => run.mutate(family.id, { onSuccess: onClose })}
      onRequestCloseAction={onClose}
    />
  );
};

const RestoreFamily: React.FC<{ family: JobFamily; onFinished: () => void }> = ({ family, onFinished }) => {
  const t = useTranslations("structure.jobCatalog.family");
  const impact = useJobFamilyRestoreImpact(family.id);
  const activate = useActivateJobFamily();
  const roles = React.useMemo(() => impact.data && rolesToRestore(impact.data.archivedJobs), [impact.data]);
  const flow = useRestoreWithChildren({
    targetId: family.id,
    impact: {
      items: roles?.map((role) => role.row),
      pausedRules: impact.data?.pausedRules,
      isFetching: impact.isFetching,
      isError: impact.isError,
      error: impact.error,
    },
    restore: (id, chosen) =>
      activate.mutateAsync({
        id,
        restoreJobIds: (roles ?? []).filter((role) => chosen?.includes(role.row.id)).flatMap((role) => role.ids),
      }),
    onFinished,
  });
  if (!flow.isDialogOpen) return null;
  return (
    <RestoreWithChildrenModal
      isOpen
      title={t("unarchiveTitle")}
      name={family.name}
      childKind="positions"
      items={flow.items}
      pausedRules={flow.pausedRules}
      isLoading={flow.isPending}
      errorMessage={flow.errorMessage}
      onConfirmAction={(ids) => void flow.confirm(ids)}
      onCancelAction={flow.cancel}
    />
  );
};
