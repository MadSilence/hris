import * as Sentry from "@sentry/nextjs";

/**
 * An error a boundary caught (`app/(app)/error.tsx`, `app/global-error.tsx`, `ErrorBoundary`). React does not pass a
 * caught error to `window.onerror`, so Sentry sees it only when told. A no-op while Sentry is off (no DSN).
 */
export const reportError = (error: unknown, where: string): void => {
  Sentry.captureException(error, { tags: { boundary: where } });
};
