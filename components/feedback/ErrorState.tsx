"use client";

import { Alert02Icon, Refresh01Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/desact/icon";
import { Illustration } from "@/components/illustrations/Illustration";
import type { Scene } from "@/components/illustrations/scenes";
import { Button } from "@/components/desact/button";
import { ApiError, ForbiddenError, NotEntitledError, NotFoundError } from "@/components/clients/exceptions";
import { isFallbackErrorMessage, isUnexpectedCode, messageForError } from "@/lib/errors/errorMessages";
import { useRetryWhatFailed } from "./useRetryWhatFailed";

/**
 * A fetch that failed, shown where the data was going to be — a read failure belongs to the region that could not
 * load, not to the whole page. `compact` is for a panel or a modal body,
 * where another button leads; on a page Try again is the one thing to do.
 */
export const ErrorState: React.FC<{
  error: unknown;
  title?: string;
  compact?: boolean;
  onRetry?: () => void;
  /** Overrides the line under the title. */
  message?: string;
}> = ({ error, title, compact = false, onRetry, message: override }) => {
  const t = useTranslations("common");
  // A commercial refusal is not a failed load: a caller's "try again" would be untrue.
  const notEntitled = error instanceof NotEntitledError;
  // Nor is a record that is gone or not theirs to see: the caller's words are about a load that may yet work.
  const answered = error instanceof NotFoundError || error instanceof ForbiddenError;
  // A failure nobody meant has no reason worth reading; a refusal keeps its own. Codes and ids stay in the log.
  const message = notEntitled || answered
    ? messageForError(error)
    : override ?? (hasReason(error) ? messageForError(error) : t("errorState.line"));
  const retryWhatFailed = useRetryWhatFailed();
  const retry = () => {
    if (!onRetry) {
      window.location.reload();
      return;
    }
    retryWhatFailed();
    onRetry();
  };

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

      {/* A record that is gone, a refusal of rights or a commercial one answers the same however often it is asked. */}
      {!answered && !notEntitled && (
        <Button type="button" variant={compact ? "secondary" : "primary"} size="sm" onClick={retry}>
          <Icon icon={Refresh01Icon} size="sm" />
          {t("actions.retry")}
        </Button>
      )}
    </div>
  );
};

const hasReason = (error: unknown): boolean => {
  if (!(error instanceof Error) || isFallbackErrorMessage(messageForError(error))) return false;
  if (error instanceof ApiError) return !isUnexpectedCode(error.code) && (error.status ?? 500) < 500;
  return error.name === "ActionError" && !isUnexpectedCode((error as { code?: string }).code);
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
