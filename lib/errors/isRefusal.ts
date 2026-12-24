import { ApiError, BackendUnavailableError } from "@/components/clients/exceptions";

/**
 * Whether the backend answered and said no — a link used, expired or withdrawn. Anything else (out of reach, broken,
 * too busy) says nothing about the link: a page that called it dead would send the person to ask for a new one.
 */
export const isRefusal = (error: unknown): boolean =>
  error instanceof ApiError &&
  !(error instanceof BackendUnavailableError) &&
  error.status !== 429 &&
  (error.status ?? 500) < 500;
