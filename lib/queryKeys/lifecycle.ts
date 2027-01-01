export const lifecycleQueryKeys = {
  templates: (type?: string | null) => ["LIFECYCLE_TEMPLATES", type ?? "ALL"] as const,
  templatesRoot: ["LIFECYCLE_TEMPLATES"] as const,
  template: (id: string) => ["LIFECYCLE_TEMPLATE", id] as const,
  catalogue: ["LIFECYCLE_CATALOGUE"] as const,
  processes: (finished: boolean, userId?: string | null) => ["LIFECYCLE_PROCESSES", finished, userId ?? "ALL"] as const,
  processesRoot: ["LIFECYCLE_PROCESSES"] as const,
  process: (id: string) => ["LIFECYCLE_PROCESS", id] as const,
  processRoot: ["LIFECYCLE_PROCESS"] as const,
  deleteImpact: (id: string) => ["LIFECYCLE_PROCESS_DELETE_IMPACT", id] as const,
  linkPreview: (id: string) => ["LIFECYCLE_PROCESS", id, "LINK_PREVIEW"] as const,
  linkPage: (id: string) => ["LIFECYCLE_PROCESS", id, "LINK_PAGE"] as const,
  myTasks: (includeDone: boolean) => ["MY_TASKS", includeDone] as const,
  myTasksRoot: ["MY_TASKS"] as const,
  // Under My tasks' root: whatever ticks one of the person's tasks refreshes Home's block with it.
  myProcess: ["MY_TASKS", "MY_PROCESS"] as const,
  questionnairesRoot: ["LIFECYCLE_QUESTIONNAIRES"] as const,
};
