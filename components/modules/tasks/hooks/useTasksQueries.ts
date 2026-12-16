"use client";

import { keepPreviousData, useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { lifecycleQueryKeys } from "@/components/modules/lifecycle/hooks";
import { NOTIFICATIONS_QUERY_KEY } from "@/components/modules/notifications/utils/notificationsQueryKeys";
import type { CompletedTasksPage, PersonProcessSummary, PersonTasks, TaskResult, TasksPage, TasksView } from "@/models/lifecycle";

/** The Tasks tab, the Tasks page and the header's process slot. */
export const tasksQueryKeys = {
  root: ["TASKS"] as const,
  person: (userId: string, assignee: string | null) => ["TASKS", "PERSON", userId, assignee ?? "ALL"] as const,
  personCompleted: (userId: string, assignee: string | null) => ["TASKS", "PERSON_COMPLETED", userId, assignee ?? "ALL"] as const,
  page: (view: TasksView, person: string | null, assignee: string | null) =>
    ["TASKS", "PAGE", view, person ?? "ALL", assignee ?? "ALL"] as const,
  pageCompleted: (view: TasksView, person: string | null, assignee: string | null) =>
    ["TASKS", "PAGE_COMPLETED", view, person ?? "ALL", assignee ?? "ALL"] as const,
  result: (taskId: string) => ["TASKS", "RESULT", taskId] as const,
  processSummaryRoot: ["PROCESS_SUMMARY"] as const,
  processSummary: (userId: string) => ["PROCESS_SUMMARY", userId] as const,
};

/** One page of a Completed list: the server's own default is 50. */
export const COMPLETED_PAGE_SIZE = 50;

const qs = (args: Record<string, string | number | null | undefined>) => {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(args)) if (value !== null && value !== undefined && value !== "") q.set(key, String(value));
  const s = q.toString();
  return s ? `?${s}` : "";
};

export const usePersonTasks = (userId: string, assignee: string | null) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PersonTasks>({
    queryKey: tasksQueryKeys.person(userId, assignee),
    queryFn: () => internalApiClient.get<PersonTasks>(`/users/${userId}/tasks${qs({ assignee })}`),
    // Keep the board and counts while a filter change loads — but never another person's board.
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[2] === userId ? previous : undefined),
  });
};

const nextPage = (last: CompletedTasksPage) => ((last.page + 1) * last.size < last.total ? last.page + 1 : undefined);

export const usePersonCompletedTasks = (userId: string, assignee: string | null, enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();
  return useInfiniteQuery<CompletedTasksPage>({
    queryKey: tasksQueryKeys.personCompleted(userId, assignee),
    queryFn: ({ pageParam }) =>
      internalApiClient.get<CompletedTasksPage>(
        `/users/${userId}/tasks/completed${qs({ assignee, page: Number(pageParam), size: COMPLETED_PAGE_SIZE })}`,
      ),
    initialPageParam: 0,
    getNextPageParam: nextPage,
    enabled,
  });
};

/** What a typed task produced — its window reads it when it opens. */
export const useTaskResult = (taskId: string, enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<TaskResult>({
    queryKey: tasksQueryKeys.result(taskId),
    queryFn: () => internalApiClient.get<TaskResult>(`/tasks/${taskId}/result`),
    enabled,
  });
};

export const useProcessSummary = (userId: string, enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PersonProcessSummary[]>({
    queryKey: tasksQueryKeys.processSummary(userId),
    queryFn: () => internalApiClient.get<PersonProcessSummary[]>(`/users/${userId}/process-summary`),
    enabled,
  });
};

export const useTasksPage = (view: TasksView, person: string | null, assignee: string | null) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<TasksPage>({
    queryKey: tasksQueryKeys.page(view, person, assignee),
    queryFn: () => internalApiClient.get<TasksPage>(`/tasks${qs({ view, person, assignee: view === "ALL" ? assignee : null })}`),
    placeholderData: keepPreviousData,
  });
};

export const useTasksPageCompleted = (view: TasksView, person: string | null, assignee: string | null, enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();
  return useInfiniteQuery<CompletedTasksPage>({
    queryKey: tasksQueryKeys.pageCompleted(view, person, assignee),
    queryFn: ({ pageParam }) =>
      internalApiClient.get<CompletedTasksPage>(
        `/tasks/completed${qs({ view, person, assignee: view === "ALL" ? assignee : null, page: Number(pageParam), size: COMPLETED_PAGE_SIZE })}`,
      ),
    initialPageParam: 0,
    getNextPageParam: nextPage,
    enabled,
  });
};

/** Everything a task's tick, move or creation can have changed: these lists, Home's My tasks, the process pages, the inbox. */
export const useInvalidateTasks = () => {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: tasksQueryKeys.root }),
      queryClient.invalidateQueries({ queryKey: tasksQueryKeys.processSummaryRoot }),
      queryClient.invalidateQueries({ queryKey: lifecycleQueryKeys.myTasksRoot }),
      queryClient.invalidateQueries({ queryKey: lifecycleQueryKeys.processRoot }),
      queryClient.invalidateQueries({ queryKey: lifecycleQueryKeys.processesRoot }),
      queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_QUERY_KEY] }),
    ]);
};
