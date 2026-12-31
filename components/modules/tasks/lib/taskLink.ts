/** The parameter `/tasks` opens one task's window by. */
export const TASK_PARAM = "task";

/** One task's window, over the Tasks page. */
export const taskWindowHref = (taskId: string): string => `/tasks?${new URLSearchParams({ [TASK_PARAM]: taskId })}`;
