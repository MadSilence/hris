"use client";

import * as React from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { showError, toastText } from "@/lib/errors/errorToast";

/**
 * "Done — undo?" for five seconds: the act is already sent; Undo calls its inverse. Only for an already reversible
 * act — never a replacement for a confirmation dialog. An answer that journals, notifies or triggers uses
 * `holdWithUndo`. Nothing is held in the browser.
 */
export const showUndoToast = ({
  message,
  onUndo,
}: {
  /**
   * What just happened, in the past tense: "Annual Leave archived". A node when part of it must give way first — a long
   * name is cut, the verb kept.
   */
  message: React.ReactNode;
  /** Puts it back. Its failure is surfaced as an ordinary error card. */
  onUndo: () => void | Promise<unknown>;
}) => {
  let settled = false;
  return toast.custom(
    (toastId) => (
      <UndoCard
        message={typeof message === "string" ? toastText(message) : message}
        onUndo={async () => {
          // Dismiss first: the undo is what the reader asked for, and leaving the card up while it
          // runs invites a second press against a window that is already closing.
          if (settled) return;
          settled = true;
          toast.dismiss(toastId);
          try {
            await onUndo();
          } catch (error) {
            showError(error);
          }
        }}
      />
    ),
    { duration: UNDO_WINDOW_MS },
  );
};

/** Five seconds, as every toast. Named so a caller widening it has to say so. */
export const UNDO_WINDOW_MS = 5000;

/**
 * The card both kinds of Undo show: the round Pine check, what happened, and Undo as the one text action in the accent — no
 * icon on it, no close button, no bar. It goes on its own when its window ends.
 */
export const UndoCard: React.FC<{
  message: React.ReactNode;
  onUndo: () => void;
  /** A second text action before Undo — "View page" after a publish. */
  action?: { label: string; onClick: () => void };
}> = ({ message, onUndo, action }) => {
  const t = useTranslations("common");
  return (
    // Sonner draws the card around a custom toast too; a second border and shadow here would nest one card in another.
    <div role="status" className="flex min-w-0 flex-1 items-center gap-3">
      <Icon icon={CheckmarkCircle02Icon} className="flex-none text-status-approved-icon" />
      <p className="min-w-0 flex-1 truncate">{message}</p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="ml-auto shrink-0 rounded-control px-2 py-1 text-body font-medium text-accent-text hover:bg-accent-subtle"
        >
          {action.label}
        </button>
      )}
      <button
        type="button"
        onClick={onUndo}
        className="ml-auto shrink-0 rounded-control px-2 py-1 text-body font-medium text-accent-text hover:bg-accent-subtle"
      >
        {t("actions.undo")}
      </button>
    </div>
  );
};
