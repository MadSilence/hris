import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { internalApiClient } from "@/components/clients/apiClient";
import { REFERENCE_OPTIONS_QK } from "@/components/hooks/useReferenceOptions/useReferenceOptions";
import {
  activateJobFamilyAction,
  activateJobRoleAction,
  archiveJobFamilyAction,
  archiveJobRoleAction,
  createJobFamilyAction,
  createJobRoleAction,
  deleteJobFamilyAction,
  deleteJobRoleAction,
  openJobRoleLevelAction,
  renameJobFamilyAction,
  saveJobLevelsAction,
  saveJobRoleAction,
} from "@/components/modules/settings/modules/jobcatalog/actions/jobCatalogActions";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import type { ActionResult } from "@/lib/errors/withActionError";
import type { JobFamily, JobFamilyRestoreImpact, JobLevelLadder, JobRole } from "@/models/job";

export const jobCatalogQueryKeys = {
  families: ["JOB_FAMILIES"] as const,
  ladder: ["JOB_LEVEL_LADDER"] as const,
  roles: ["JOB_ROLE"] as const,
  role: (id: string) => ["JOB_ROLE", id] as const,
};

/** Families with their positions, archived ones included. */
export const useJobFamilies = (enabled = true) =>
  useQuery({
    queryKey: jobCatalogQueryKeys.families,
    queryFn: () => internalApiClient.get<JobFamily[]>("/job-family"),
    enabled,
  });

export const useJobLevelLadder = (enabled = true) =>
  useQuery({
    queryKey: jobCatalogQueryKeys.ladder,
    queryFn: () => internalApiClient.get<JobLevelLadder>("/job-levels/ladder"),
    enabled,
  });

export const useJobRole = (id: string) =>
  useQuery({
    queryKey: jobCatalogQueryKeys.role(id),
    queryFn: () => internalApiClient.get<JobRole>(`/job-roles/${id}`),
  });

/** The archived positions a family may bring back with it. */
export const useJobFamilyRestoreImpact = (id: string | null) =>
  useQuery({
    queryKey: ["JOB_FAMILY_RESTORE_IMPACT", id],
    queryFn: () => internalApiClient.get<JobFamilyRestoreImpact>(`/job-family/${id}/restore-impact`),
    enabled: id !== null,
    // The dialog states what is true now, not what the last look found.
    staleTime: 0,
    gcTime: 0,
  });

/** The matrix, and every picker that lists positions or levels. */
const useInvalidateCatalog = () => {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: jobCatalogQueryKeys.families }),
      client.invalidateQueries({ queryKey: jobCatalogQueryKeys.ladder }),
      client.invalidateQueries({ queryKey: [REFERENCE_OPTIONS_QK, "jobs"] }),
      client.invalidateQueries({ queryKey: [REFERENCE_OPTIONS_QK, "levels"] }),
    ]);
};

const useCatalogMutation = <Input, Output>(action: (input: Input) => Promise<ActionResult<Output>>) => {
  const client = useQueryClient();
  const invalidate = useInvalidateCatalog();
  return useMutation({
    mutationFn: async (input: Input) => unwrapAction(await action(input)),
    onSuccess: async () => {
      // Pages of roles are read again when opened: the ladder and the families show on them too.
      client.removeQueries({ queryKey: jobCatalogQueryKeys.roles, type: "inactive" });
      await invalidate();
    },
    // A refusal can mean somebody saved first: the next try has to start from what they saved.
    onError: () => invalidate(),
  });
};

export const useCreateJobFamily = () => useCatalogMutation(createJobFamilyAction);
export const useRenameJobFamily = () => useCatalogMutation(renameJobFamilyAction);
export const useArchiveJobFamily = () => useCatalogMutation(archiveJobFamilyAction);
export const useActivateJobFamily = () => useCatalogMutation(activateJobFamilyAction);
export const useDeleteJobFamily = () => useCatalogMutation(deleteJobFamilyAction);
export const useSaveJobLevels = () => useCatalogMutation(saveJobLevelsAction);
export const useCreateJobRole = () => useCatalogMutation(createJobRoleAction);
export const useOpenJobRoleLevel = () => useCatalogMutation(openJobRoleLevelAction);
/** From the list, where no role's page is open. */
export const useRestoreJobRole = () => useCatalogMutation(activateJobRoleAction);
export const useDeleteJobRole = () => useCatalogMutation(deleteJobRoleAction);

/** On the role's own page, which reads it again. The page may be open under the id of any of the role's positions. */
const useRolePageMutation = (id: string, action: (id: string) => Promise<ActionResult<void>>) => {
  const client = useQueryClient();
  const invalidate = useInvalidateCatalog();
  return useMutation({
    mutationFn: async () => unwrapAction(await action(id)),
    onSuccess: async () => {
      await Promise.all([client.invalidateQueries({ queryKey: jobCatalogQueryKeys.roles }), invalidate()]);
    },
  });
};

export const useArchiveJobRole = (id: string) => useRolePageMutation(id, archiveJobRoleAction);
export const useActivateJobRole = (id: string) => useRolePageMutation(id, activateJobRoleAction);

/**
 * A level taken away folds its position into another, so the id the page was opened with may be gone after the save:
 * the answer is put under both, and nothing asks for the old one again.
 */
export const useSaveJobRole = () => {
  const client = useQueryClient();
  const invalidate = useInvalidateCatalog();
  return useMutation({
    mutationFn: async (input: Parameters<typeof saveJobRoleAction>[0]) => unwrapAction(await saveJobRoleAction(input)),
    onSuccess: async (role, { id }) => {
      client.setQueryData(jobCatalogQueryKeys.role(id), role);
      client.setQueryData(jobCatalogQueryKeys.role(role.id), role);
      await invalidate();
    },
    onError: () => Promise.all([client.invalidateQueries({ queryKey: jobCatalogQueryKeys.roles }), invalidate()]),
  });
};
