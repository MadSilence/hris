export const DEPARTMENTS_QUERY_KEY = "departments";

export const departmentQueryKeys = {
  tree: (includeArchived: boolean) =>
    [DEPARTMENTS_QUERY_KEY, "tree", includeArchived] as const,
  restoreImpact: (id: string | null) => [DEPARTMENTS_QUERY_KEY, "restore-impact", id] as const,
};
