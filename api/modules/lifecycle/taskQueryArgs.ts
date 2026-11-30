import type { TasksView } from "@/models/lifecycle";

/** `page` and `size` from a query, left out when absent or not a number — the backend has its own defaults. */
export const pageArgs = (params: URLSearchParams): { page?: number; size?: number } => {
  const num = (key: string) => {
    const raw = params.get(key);
    const n = raw === null ? NaN : Number(raw);
    return Number.isInteger(n) && n >= 0 ? n : undefined;
  };
  return { page: num("page"), size: num("size") };
};

/** The page's tab: All tasks only when asked for, My tasks otherwise. */
export const viewArg = (params: URLSearchParams): TasksView => (params.get("view") === "ALL" ? "ALL" : "MINE");
