import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { internalApiClient } from "@/components/clients/apiClient";
import {
  activateJobFamilyAction,
  activateJobRoleAction,
  createJobFamilyAction,
  createJobRoleAction,
  openJobRoleLevelAction,
  renameJobFamilyAction,
  saveJobLevelsAction,
  saveJobRoleAction,
} from "@/components/modules/settings/modules/jobcatalog/actions/jobCatalogActions";
import { jobCatalogQueryKeys } from "@/components/modules/settings/modules/jobcatalog/jobCatalogQueryKeys";
import { useRefreshUnits } from "@/components/modules/settings/shared/unitLifecycle";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import type { ActionResult } from "@/lib/errors/withActionError";
import type { JobFamily, JobFamilyRestoreImpact, JobLevelLadder, JobRole } from "@/models/job";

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

const useCatalogMutation = <Input, Output>(action: (input: Input) => Promise<ActionResult<Output>>) => {
  const client = useQueryClient();
  const invalidate = useRefreshUnits("job-roles");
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
export const useActivateJobFamily = () => useCatalogMutation(activateJobFamilyAction);
export const useSaveJobLevels = () => useCatalogMutation(saveJobLevelsAction);
export const useCreateJobRole = () => useCatalogMutation(createJobRoleAction);
export const useOpenJobRoleLevel = () => useCatalogMutation(openJobRoleLevelAction);
/** From the list, where no role's page is open. */
export const useRestoreJobRole = () => useCatalogMutation(activateJobRoleAction);

/** On the role's own page, which reads it again. The page may be open under the id of any of the role's positions. */
export const useActivateJobRole = (id: string) => {
  const client = useQueryClient();
  const invalidate = useRefreshUnits("job-roles");
  return useMutation({
    mutationFn: async () => unwrapAction(await activateJobRoleAction(id)),
    onSuccess: async () => {
      await Promise.all([client.invalidateQueries({ queryKey: jobCatalogQueryKeys.roles }), invalidate()]);
    },
  });
};

/**
 * A level taken away folds its position into another, so the id the page was opened with may be gone after the save:
 * the answer is put under both, and nothing asks for the old one again.
 */
export const useSaveJobRole = () => {
  const client = useQueryClient();
  const invalidate = useRefreshUnits("job-roles");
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
