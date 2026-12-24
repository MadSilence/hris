"use client";

import { Alert02Icon, Refresh01Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/desact/icon";
import { Illustration } from "@/components/illustrations/Illustration";
import type { Scene } from "@/components/illustrations/scenes";
import { Button } from "@/components/desact/button";
import { ApiError, ForbiddenError, NotEntitledError, NotFoundError } from "@/components/clients/exceptions";
import { isFallbackErrorMessage, messageForError } from "@/lib/errors/errorMessages";

/**
 * A fetch that failed, shown where the data was going to be — a read failure belongs to the region that could not
 * load, not to the whole page. `compact` is for a panel or a modal body.
 */
export const ErrorState: React.FC<{
  error: unknown;
  title?: string;
  compact?: boolean;
  onRetry?: () => void;
  /**
   * Overrides the resolved text. The route boundary passes the generic sentence: an error that reached it is
   * unexpected, and its message was written for a developer.
   */
  message?: string;
}> = ({ error, title, compact = false, onRetry, message: override }) => {
  const t = useTranslations("common");
  // A commercial refusal is not a failed load: a caller's "try again" would be untrue.
  const notEntitled = error instanceof NotEntitledError;
  // Nor is a record that is gone or not theirs to see: the caller's words are about a load that may yet work.
  const answered = error instanceof NotFoundError || error instanceof ForbiddenError;
  const message = notEntitled || answered ? messageForError(error) : override ?? messageForError(error);
  const apiError = error instanceof ApiError ? error : undefined;

  // The code is shown only when the sentence says nothing specific — then it is what support can match on.
  // The request id is never shown; it stays in the log.
  const reference = isFallbackErrorMessage(message) ? apiError?.code : undefined;

  const heading = answered || !title ? t(defaultHeading(error)) : title;

  return (
    <div
      role="alert"
      className={
        compact
          ? "flex flex-col items-center gap-3 px-4 py-8 text-center"
          : "flex min-h-[40vh] flex-col items-center justify-center gap-4 p-8 text-center"
      }
    >
      {compact ? (
        <div className="flex h-10 w-10 items-center justify-center rounded-pill bg-subtle">
          <Icon icon={Alert02Icon} className="text-secondary" />
        </div>
      ) : (
        <Illustration scene={sceneFor(error)} size="s" />
      )}

      <div className="flex flex-col gap-1">
        <p className="text-card-title text-primary">{heading}</p>
        <p className="max-w-md text-body text-secondary">{message}</p>
      </div>

      {reference && (
        <p className="font-mono text-hint text-tertiary" data-testid="error-reference">
          {reference}
        </p>
      )}

      {/* A record that is gone, a refusal of rights or a commercial one answers the same however often it is asked. */}
      {!answered && !notEntitled && (
        <Button type="button" variant="secondary" size="sm" onClick={onRetry ?? (() => window.location.reload())}>
          <Icon icon={Refresh01Icon} size="sm" />
          {t("actions.retry")}
        </Button>
      )}
    </div>
  );
};

const defaultHeading = (error: unknown) => {
  if (error instanceof ForbiddenError) return "access.private" as const;
  if (error instanceof NotFoundError) return "errorState.notFound" as const;
  return "errorState.didNotLoad" as const;
};

const sceneFor = (error: unknown): Scene => {
  if (error instanceof ForbiddenError || error instanceof NotEntitledError) return "policies";
  if (error instanceof NotFoundError) return "no-results-s";
  return "something-broke";
};
