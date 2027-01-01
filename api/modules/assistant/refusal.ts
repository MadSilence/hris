import { ApiError } from "@/components/clients/exceptions";

/** The assistant's own refusal — a limit, a budget, no assistant here — as its code; null for any other failure. */
export const refusalOf = (error: unknown): { code: string; params?: string[] } | null =>
  error instanceof ApiError && error.code?.startsWith("AST") ? { code: error.code, params: error.params } : null;
