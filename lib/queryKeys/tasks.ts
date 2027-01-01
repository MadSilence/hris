import { useQueryClient } from "@tanstack/react-query";
import { lifecycleQueryKeys } from "./lifecycle";
import { NOTIFICATIONS_QUERY_KEY } from "./notifications";
import type { TasksView } from "@/models/lifecycle";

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

/** Whatever shows a task: these lists, the header's slot, Home's My tasks, the process pages, and the inbox with its count. */
export const TASK_READS = [
  tasksQueryKeys.root,
  tasksQueryKeys.processSummaryRoot,
  lifecycleQueryKeys.myTasksRoot,
  lifecycleQueryKeys.processRoot,
  lifecycleQueryKeys.processesRoot,
  [NOTIFICATIONS_QUERY_KEY],
];

/** After a task's tick, move or creation. */
export const useInvalidateTasks = () => {
  const queryClient = useQueryClient();
  return () => Promise.all(TASK_READS.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
};
