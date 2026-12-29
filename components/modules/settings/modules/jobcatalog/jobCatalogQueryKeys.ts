export const jobCatalogQueryKeys = {
  families: ["JOB_FAMILIES"] as const,
  ladder: ["JOB_LEVEL_LADDER"] as const,
  roles: ["JOB_ROLE"] as const,
  role: (id: string) => ["JOB_ROLE", id] as const,
};
