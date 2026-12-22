export const TEAMS_QUERY_KEY = "teams";

export const teamQueryKeys = {
  all: [TEAMS_QUERY_KEY] as const,
  list: () => [TEAMS_QUERY_KEY, "list"] as const,
  people: () => [TEAMS_QUERY_KEY, "people"] as const,
  restoreImpact: (id: string | null) => [TEAMS_QUERY_KEY, "restore-impact", id] as const,
};
