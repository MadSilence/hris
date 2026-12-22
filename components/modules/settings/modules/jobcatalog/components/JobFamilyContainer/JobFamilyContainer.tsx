"use client";

import { freeCopyName } from "@/lib/copyName";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useJobFamily } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useJobFamily";
import { useJobLevelGroups } from "@/components/modules/settings/modules/jobcatalog/hooks/JobLevelGroup/useJobLevelGroups";
import { JobFamilyComponent } from "@/components/modules/settings/modules/jobcatalog/components/JobFamilyContainer/components/JobFamily/JobFamilyComponent";
import {
  JobFamilyModal,
  JobFamilyModalMode,
} from "@/components/modules/settings/modules/jobcatalog/components/JobFamilyModal";
import {
  JobModal,
  JobModalMode,
} from "@/components/modules/settings/modules/jobcatalog/components/JobModal";
import {
  CatalogImpactAction,
  CatalogImpactModal,
} from "@/components/modules/settings/modules/jobcatalog/components/CatalogImpactModal";
import { JobFamilyFormValues } from "@/components/modules/settings/modules/jobcatalog/components/JobFamilyForm";
import { JobFormValues, NO_LEVEL } from "@/components/modules/settings/modules/jobcatalog/components/JobForm";
import { ActionStatus } from "@/components/models/ActionStatus";
import { Job, JobFamily } from "@/models/job";

import { useCreateJobFamilyAction } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useCreateJobFamilyAction";
import { useUpdateJobFamilyAction } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useUpdateJobFamilyAction";
import { useDuplicateJobFamilyAction } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useDuplicateJobFamilyAction";
import { useArchiveJobFamilyAction } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useArchiveJobFamilyAction";
import { useActivateJobFamilyAction } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useActivateJobFamilyAction";
import { useDeleteJobFamilyAction } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useDeleteJobFamilyAction";
import { useCreateJobAction } from "@/components/modules/settings/modules/jobcatalog/hooks/Job/useCreateJobAction";
import { useUpdateJobAction } from "@/components/modules/settings/modules/jobcatalog/hooks/Job/useUpdateJobAction";
import { useArchiveJobAction } from "@/components/modules/settings/modules/jobcatalog/hooks/Job/useArchiveJobAction";
import { useActivateJobAction } from "@/components/modules/settings/modules/jobcatalog/hooks/Job/useActivateJobAction";
import { useDeleteJobAction } from "@/components/modules/settings/modules/jobcatalog/hooks/Job/useDeleteJobAction";
import { AssignPeopleModal } from "@/components/audience/assignment/AssignPeopleModal";
import { JOB_FAMILY_QUERY_KEY } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useJobFamily";
import { useJobFamilyRestoreImpact } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useJobFamilyRestoreImpact";
import {
  RestoreWithChildrenModal,
  useRestoreWithChildren,
  type RestoreChild,
} from "@/components/modules/settings/shared/RestoreWithChildrenModal";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import { useArchiveImpact, useRestoreAsking } from "@/components/modules/archive";
import { useAssignmentRulesImpact } from "@/components/modules/settings/shared/AssignmentRulesNotice";

/** What the family dialog is currently doing, and to which family. */
type FamilyDialog = { mode: JobFamilyModalMode; family: JobFamily | null };
/** Editing needs the job; creating needs the family it lands in. */
type JobDialog = { mode: JobModalMode; job: Job | null; family: JobFamily | null };
/** Archive and delete share one dialog, keyed by what is being acted on. */
type ImpactDialog =
  | { action: CatalogImpactAction; kind: "family"; family: JobFamily }
  | { action: CatalogImpactAction; kind: "job"; job: Job };

const NONE_TO_NULL = (levelId: string): string | null => (levelId === NO_LEVEL ? null : levelId);

export default function JobFamilyContainer() {
  const t = useTranslations("structure.jobCatalog");
  const { data, isLoading, error } = useJobFamily();

  const [familyDialog, setFamilyDialog] = useState<FamilyDialog | null>(null);
  const [jobDialog, setJobDialog] = useState<JobDialog | null>(null);
  const [impactDialog, setImpactDialog] = useState<ImpactDialog | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // Family just created — the list scrolls to it once the refetched data contains it.
  const [focusFamilyId, setFocusFamilyId] = useState<string | null>(null);
  /** The position whose assignment modal is open, if any. */
  const [assignJob, setAssignJob] = useState<Job | null>(null);
  /** The family whose Unarchive was pressed; the restore flow decides whether a choice is needed. */
  const [restoreTarget, setRestoreTarget] = useState<JobFamily | null>(null);

  // The grade picker is only needed once a job dialog is open; fetching it with the page would
  // cost every visitor a request for a list most of them never see.
  const { data: levelGroups, isLoading: isLevelsLoading } = useJobLevelGroups(jobDialog !== null);

  const createFamily = useCreateJobFamilyAction();
  const updateFamily = useUpdateJobFamilyAction();
  const duplicateFamily = useDuplicateJobFamilyAction();
  const archiveFamily = useArchiveJobFamilyAction();
  const activateFamily = useActivateJobFamilyAction();
  const deleteFamily = useDeleteJobFamilyAction();

  const createJob = useCreateJobAction();
  const updateJob = useUpdateJobAction();
  const archiveJob = useArchiveJobAction();
  const activateJob = useActivateJobAction();
  const deleteJob = useDeleteJobAction();

  const restoreImpact = useJobFamilyRestoreImpact(restoreTarget?.id ?? null);
  const jobBeingDeleted = impactDialog?.action === "delete" && impactDialog.kind === "job" ? impactDialog.job : null;
  const jobDeleteImpact = useAssignmentRulesImpact("jobs", jobBeingDeleted?.id ?? null, jobBeingDeleted !== null);
  const familyBeingDeleted =
    impactDialog?.action === "delete" && impactDialog.kind === "family" ? impactDialog.family : null;
  // Deleting a family deletes its positions, so their rules and flows are counted with it.
  const familyDeleteImpact = useAssignmentRulesImpact(
    "job-family",
    familyBeingDeleted?.id ?? null,
    familyBeingDeleted !== null,
  );
  const deleteImpact = familyBeingDeleted ? familyDeleteImpact : jobDeleteImpact;
  const beingArchived = impactDialog?.action === "archive" ? impactDialog : null;
  const archiveImpact = useArchiveImpact(
    beingArchived?.kind === "family" ? "job-family" : "jobs",
    beingArchived ? (beingArchived.kind === "family" ? beingArchived.family.id : beingArchived.job.id) : null,
  );
  const impact = beingArchived ? archiveImpact : deleteImpact;
  const restoreChildren = useMemo<RestoreChild[] | undefined>(
    () =>
      restoreImpact.data?.archivedJobs.map((job) => ({
        id: job.id,
        name: job.name,
        detail: job.code,
        parentId: null,
        depth: 1,
        archivedAt: job.archivedAt,
        archivedWithParent: job.archivedWithFamily,
      })),
    [restoreImpact.data],
  );
  const restoreFlow = useRestoreWithChildren({
    targetId: restoreTarget?.id ?? null,
    impact: {
      items: restoreChildren,
      pausedRules: restoreImpact.data?.pausedRules,
      isFetching: restoreImpact.isFetching,
      isError: restoreImpact.isError,
      error: restoreImpact.error,
    },
    restore: async (id, restoreJobIds) => {
      // The catalogue's hooks hand the envelope back rather than throwing; the flow wants a rejection.
      const result = await activateFamily.mutateAsync({ id, restoreJobIds });
      if (result.status === ActionStatus.ERROR) {
        throw new Error(result.errorMessage ?? fallbackErrorMessage());
      }
    },
    onFinished: () => setRestoreTarget(null),
  });

  const families = useMemo(() => data ?? [], [data]);

  /** Names taken by *other* families — the one being edited may keep its own. */
  const otherFamilyNames = useMemo(() => {
    const current = familyDialog?.mode === "edit" ? familyDialog.family?.id : undefined;
    return families.filter((f) => f.id !== current).map((f) => f.name);
  }, [families, familyDialog]);

  /** Codes taken by *other* positions, for the job form's inline check. */
  const otherJobCodes = useMemo(() => {
    const current = jobDialog?.mode === "edit" ? jobDialog.job?.id : undefined;
    return families
      .flatMap((f) => f.jobs)
      .filter((j) => j.id !== current && j.code)
      .map((j) => j.code as string);
  }, [families, jobDialog]);

  const closeDialogs = () => {
    setFamilyDialog(null);
    setJobDialog(null);
    setImpactDialog(null);
    setErrorMessage(null);
  };

  /**
   * Mutations return an envelope rather than throwing, so success is a value to inspect.
   * `onCreated` receives the new id when the caller wants to reveal what was just made.
   */
  const settle = (
    result: { status: ActionStatus; errorMessage?: string; data?: { id: string } },
    onCreated?: (id: string | null) => void,
  ) => {
    if (result.status === ActionStatus.SUCCESS) {
      onCreated?.(result.data?.id ?? null);
      closeDialogs();
      return;
    }
    setErrorMessage(result.errorMessage ?? t("errors.generic"));
  };

  const submitFamily = async (values: JobFamilyFormValues) => {
    setErrorMessage(null);
    if (!familyDialog) return;

    const description = values.description || null;

    if (familyDialog.mode === "create") {
      settle(await createFamily.mutateAsync({ name: values.name, description }), setFocusFamilyId);
      return;
    }
    if (familyDialog.mode === "duplicate" && familyDialog.family) {
      settle(
        await duplicateFamily.mutateAsync({ id: familyDialog.family.id, name: values.name }),
        setFocusFamilyId,
      );
      return;
    }
    if (familyDialog.family) {
      settle(
        await updateFamily.mutateAsync({
          id: familyDialog.family.id,
          name: values.name,
          description,
          clearDescription: description === null,
          // The dialog holds the family as it was when opened, so this is the version the form
          // was filled from — a refetch while it is open does not move it.
          version: familyDialog.family.version,
        }),
      );
    }
  };

  const submitJob = async (values: JobFormValues) => {
    setErrorMessage(null);
    if (!jobDialog) return;

    const levelId = NONE_TO_NULL(values.levelId);
    const code = values.code || null;
    const description = values.description || null;

    if (jobDialog.mode === "edit" && jobDialog.job) {
      settle(
        await updateJob.mutateAsync({
          id: jobDialog.job.id,
          name: values.name,
          familyId: values.familyId,
          levelId,
          clearLevel: levelId === null,
          code,
          clearCode: code === null,
          description,
          clearDescription: description === null,
          version: jobDialog.job.version,
        }),
      );
      return;
    }

    settle(
      await createJob.mutateAsync({
        familyId: values.familyId,
        levelId,
        name: values.name,
        code,
        description,
      }),
    );
  };

  const confirmImpact = async () => {
    setErrorMessage(null);
    if (!impactDialog) return;

    if (impactDialog.kind === "family") {
      const id = impactDialog.family.id;
      settle(
        impactDialog.action === "delete"
          ? await deleteFamily.mutateAsync({ id })
          : await archiveFamily.mutateAsync({ id }),
      );
      return;
    }

    const id = impactDialog.job.id;
    settle(
      impactDialog.action === "delete"
        ? await deleteJob.mutateAsync({ id })
        : await archiveJob.mutateAsync({ id }),
    );
  };

  const restoreFamily = (family: JobFamily) => {
    setErrorMessage(null);
    setRestoreTarget(family);
  };

  const jobRestore = useRestoreAsking({
    resource: "jobs",
    restore: (id) => activateJob.mutateAsync({ id }),
  });

  if (error) {
    return (
      <div className="py-10 text-body text-tertiary">{t("errors.loadFailed")}</div>
    );
  }


  const isFamilySaving =
    createFamily.isPending || updateFamily.isPending || duplicateFamily.isPending;
  const isJobSaving = createJob.isPending || updateJob.isPending;
  const isImpactPending =
    archiveFamily.isPending || deleteFamily.isPending || archiveJob.isPending || deleteJob.isPending;

  return (
    <>
      {/*
        `semantics: "replace"` because a person holds one position — assigning them here is a move, and
        the modal says so.
      */}
      {assignJob && (
        <AssignPeopleModal
          isOpen
          onCloseAction={() => setAssignJob(null)}
          basePath="/jobs"
          assignableId={assignJob.id}
          assignableName={assignJob.name}
          kind="position"
          semantics="replace"
          invalidateKeys={[[JOB_FAMILY_QUERY_KEY]]}
        />
      )}

      <JobFamilyComponent
        jobFamilies={families}
        isLoading={isLoading}
        onCreateFamily={() => setFamilyDialog({ mode: "create", family: null })}
        onEditFamily={(family) => setFamilyDialog({ mode: "edit", family })}
        onDuplicateFamily={(family) => setFamilyDialog({ mode: "duplicate", family })}
        onArchiveFamily={(family) => setImpactDialog({ action: "archive", kind: "family", family })}
        onActivateFamily={restoreFamily}
        onDeleteFamily={(family) => setImpactDialog({ action: "delete", kind: "family", family })}
        onCreateJob={(family) => setJobDialog({ mode: "create", job: null, family })}
        onEditJob={(job) => setJobDialog({ mode: "edit", job, family: null })}
        onDuplicateJob={(job) => setJobDialog({ mode: "duplicate", job, family: null })}
        onAssignJob={setAssignJob}
        onArchiveJob={(job) => setImpactDialog({ action: "archive", kind: "job", job })}
        onActivateJob={(job) => void jobRestore.start(job)}
        onDeleteJob={(job) => setImpactDialog({ action: "delete", kind: "job", job })}
        focusFamilyId={focusFamilyId}
        onFocusFamilyHandled={() => setFocusFamilyId(null)}
      />

      {familyDialog && (
        <JobFamilyModal
          isOpen
          isLoading={isFamilySaving}
          mode={familyDialog.mode}
          existingNames={otherFamilyNames}
          errorMessage={errorMessage}
          initialValues={familyInitialValues(familyDialog, t, otherFamilyNames)}
          onConfirmAction={submitFamily}
          onRequestCloseAction={closeDialogs}
        />
      )}

      {jobDialog && (
        <JobModal
          isOpen
          isLoading={isJobSaving}
          mode={jobDialog.mode}
          families={families}
          levelGroups={levelGroups ?? []}
          isLevelsLoading={isLevelsLoading}
          takenCodes={otherJobCodes}
          errorMessage={errorMessage}
          initialValues={jobInitialValues(jobDialog, t, families)}
          onConfirmAction={submitJob}
          onRequestCloseAction={closeDialogs}
        />
      )}

      {impactDialog && (
        <CatalogImpactModal
          isOpen
          isLoading={isImpactPending}
          action={impactDialog.action}
          errorMessage={errorMessage}
          {...impactProps(impactDialog)}
          assignmentRuleCount={deleteImpact.data?.assignmentRuleCount}
          automations={impact.data?.automations}
          planned={beingArchived ? archiveImpact.data?.planned : undefined}
          isImpactLoading={impact.isLoading}
          isImpactError={impact.isError}
          onConfirmAction={confirmImpact}
          onRequestCloseAction={closeDialogs}
        />
      )}

      {jobRestore.dialog}

      {restoreTarget && restoreFlow.isDialogOpen && (
        <RestoreWithChildrenModal
          key={restoreTarget.id}
          isOpen
          title={t("family.unarchiveTitle")}
          name={restoreTarget.name}
          childKind="positions"
          items={restoreFlow.items}
          pausedRules={restoreFlow.pausedRules}
          isLoading={restoreFlow.isPending}
          errorMessage={restoreFlow.errorMessage}
          onConfirmAction={(ids) => void restoreFlow.confirm(ids)}
          onCancelAction={restoreFlow.cancel}
        />
      )}
    </>
  );
}

type JobCatalogTranslator = ReturnType<typeof useTranslations<"structure.jobCatalog">>;

const familyInitialValues = (
  dialog: FamilyDialog,
  t: JobCatalogTranslator,
  taken: string[],
): Partial<JobFamilyFormValues> | undefined => {
  if (!dialog.family) return undefined;

  // A duplicate opens with a name that is free, so the inline uniqueness check passes on sight.
  const name = dialog.mode === "duplicate" ? freeCopyName(t("copyName", { name: dialog.family.name }), taken) : dialog.family.name;
  return { name, description: dialog.family.description ?? "" };
};

const jobInitialValues = (
  dialog: JobDialog,
  t: JobCatalogTranslator,
  families: JobFamily[],
): Partial<JobFormValues> | undefined => {
  if (dialog.mode === "create") {
    return dialog.family ? { familyId: dialog.family.id } : undefined;
  }
  if (!dialog.job) return undefined;

  const job = dialog.job;
  return {
    // A duplicate carries everything over except the code, which is unique per company.
    name:
      dialog.mode === "duplicate"
        ? freeCopyName(t("copyName", { name: job.name }), families.find((f) => f.id === job.familyId)?.jobs.map((j) => j.name) ?? [])
        : job.name,
    familyId: job.familyId ?? "",
    levelId: job.level?.id ?? NO_LEVEL,
    code: dialog.mode === "duplicate" ? "" : job.code ?? "",
    description: job.description ?? "",
  };
};

const impactProps = (dialog: ImpactDialog) => {
  if (dialog.kind === "family") {
    return {
      entityLabel: "job family" as const,
      entityName: dialog.family.name,
      affectedPeople: dialog.family.assignedUsersCount,
      // Archiving takes only the positions still active; deleting takes every one of them.
      affectedJobs:
        dialog.action === "archive"
          ? dialog.family.jobs.filter((job) => !job.archived).length
          : dialog.family.jobs.length,
    };
  }
  return {
    entityLabel: "job" as const,
    entityName: dialog.job.name,
    affectedPeople: dialog.job.assignedUsersCount,
  };
};
