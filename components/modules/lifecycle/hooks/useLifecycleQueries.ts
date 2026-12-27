"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type {
  CatalogueTemplate,
  JoinerPage,
  MyProcess,
  Process,
  ProcessDeleteImpact,
  ProcessLinkPage,
  ProcessSummary,
  ProcessType,
  Task,
  Template,
  TemplateSummary,
} from "@/models/lifecycle";
import { lifecycleQueryKeys } from "./lifecycleQueryKeys";

export const useLifecycleTemplates = (type?: ProcessType | null, enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<TemplateSummary[]>({
    queryKey: lifecycleQueryKeys.templates(type),
    queryFn: () => internalApiClient.get<TemplateSummary[]>(`/lifecycle/templates${type ? `?type=${type}` : ""}`),
    enabled,
  });
};

export const useLifecycleTemplate = (id: string | null) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<Template>({
    queryKey: lifecycleQueryKeys.template(id ?? ""),
    queryFn: () => internalApiClient.get<Template>(`/lifecycle/templates/${id}`),
    enabled: Boolean(id),
  });
};

/** The noddo catalogue Add template offers. */
export const useLifecycleCatalogue = (enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<CatalogueTemplate[]>({
    queryKey: lifecycleQueryKeys.catalogue,
    queryFn: () => internalApiClient.get<CatalogueTemplate[]>("/lifecycle/templates/catalogue"),
    enabled,
    staleTime: Infinity,
  });
};

/** `finished`: the completed and canceled ones instead of those still running. */
export const useLifecycleProcesses = (finished: boolean, userId?: string | null) => {
  const { internalApiClient } = useAppDataContext();
  const q = new URLSearchParams();
  // Sent both ways: with no value the server answers every process, finished ones included.
  q.set("finished", String(finished));
  if (userId) q.set("userId", userId);
  const qs = q.toString();
  return useQuery<ProcessSummary[]>({
    queryKey: lifecycleQueryKeys.processes(finished, userId),
    queryFn: () => internalApiClient.get<ProcessSummary[]>(`/lifecycle/processes${qs ? `?${qs}` : ""}`),
  });
};

export const useLifecycleProcess = (id: string) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<Process>({
    queryKey: lifecycleQueryKeys.process(id),
    queryFn: () => internalApiClient.get<Process>(`/lifecycle/processes/${id}`),
  });
};

export const useProcessDeleteImpact = (id: string, enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<ProcessDeleteImpact>({
    queryKey: lifecycleQueryKeys.deleteImpact(id),
    queryFn: () => internalApiClient.get<ProcessDeleteImpact>(`/lifecycle/processes/${id}/delete-impact`),
    enabled,
  });
};

/** The joiner's link page as they see it, read-only — "Open the page". */
export const useProcessLinkPreview = (id: string, enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<JoinerPage>({
    queryKey: lifecycleQueryKeys.linkPreview(id),
    queryFn: () => internalApiClient.get<JoinerPage>(`/lifecycle/processes/${id}/link/preview`),
    enabled,
  });
};

/** What one process's page shows beside the tasks, read anew each time its window opens. */
export const useProcessLinkPage = (id: string, enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<ProcessLinkPage>({
    queryKey: lifecycleQueryKeys.linkPage(id),
    queryFn: () => internalApiClient.get<ProcessLinkPage>(`/lifecycle/processes/${id}/link-page`),
    enabled,
    gcTime: 0,
  });
};

/** Home's block: the running process the signed-in person is about, or null when there is none (204). */
export const useMyProcess = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<MyProcess | null>({
    queryKey: lifecycleQueryKeys.myProcess,
    queryFn: async () => (await internalApiClient.get<MyProcess | undefined>("/lifecycle/my-process")) ?? null,
  });
};

export const useMyTasks = (includeDone: boolean) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<Task[]>({
    queryKey: lifecycleQueryKeys.myTasks(includeDone),
    queryFn: () => internalApiClient.get<Task[]>(`/tasks/mine${includeDone ? "?includeDone=true" : ""}`),
  });
};

/** Everything a lifecycle mutation can have changed. */
export const useInvalidateLifecycle = () => {
  const queryClient = useQueryClient();
  return () => Promise.all([
    queryClient.invalidateQueries({ queryKey: lifecycleQueryKeys.templatesRoot }),
    queryClient.invalidateQueries({ queryKey: ["LIFECYCLE_TEMPLATE"] }),
    queryClient.invalidateQueries({ queryKey: lifecycleQueryKeys.processesRoot }),
    queryClient.invalidateQueries({ queryKey: lifecycleQueryKeys.processRoot }),
    queryClient.invalidateQueries({ queryKey: lifecycleQueryKeys.myTasksRoot }),
    queryClient.invalidateQueries({ queryKey: lifecycleQueryKeys.questionnairesRoot }),
  ]);
};
