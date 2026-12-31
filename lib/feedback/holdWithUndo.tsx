"use client";

import { errorCodes } from "@/lib/errors/codes";
import { toast } from "sonner";
import { ActionStatus } from "@/components/models/ActionStatus";
import { withStepUpAction } from "@/components/modules/mfa/stepUp/stepUp";
import { showActionError, showError } from "@/lib/errors/errorToast";
import type { ActionResult } from "@/lib/errors/withActionError";
import type { HeldActionKind } from "@/models/heldActions";
import {
  applyHeldActionAction,
  cancelHeldActionAction,
  holdActionAction,
  waitHeldActionAction,
} from "@/components/modules/heldActions/actions";
import { UndoCard, UNDO_WINDOW_MS } from "./undoToast";


/**
 * After the moment has passed, how long until the lists the action changes are read again: the server's worker claims
 * due rows every second, so it is applied within about that.
 */
export const APPLIED_SETTLE_MS = 1500;

type Invalidate = () => unknown;

/**
 * A server action that could not be called at all (the network, a deploy) throws rather than answering; it is shown as
 * any failure is, and read as a refusal.
 */
const call = async <T,>(action: () => Promise<ActionResult<T>>): Promise<ActionResult<T> | null> => {
  try {
    return await action();
  } catch (error) {
    showError(error);
    return null;
  }
};

/** Re-reads, whatever it answers: a failed refresh is the query's own business, shown where the list is. */
const refresh = async (invalidate: Invalidate) => {
  try {
    await invalidate();
  } catch {
    // The list shows its own error state.
  }
};

const refusedOtherThanTooLate = (result: ActionResult<unknown> | null) =>
  result !== null && result.status !== ActionStatus.SUCCESS && result.code !== errorCodes.heldAction.ALREADY_APPLIED;

/**
 * An answer with Undo **held on the server**: the server checks it at once (a refusal shows as a direct call's
 * would), then applies it at its moment whatever the browser does. Undo cancels; closing the toast applies now.
 * Sonner pauses its timer on hover and hidden pages, so the toast never ends on its own and is closed here at the
 * server's moment. Resolves `true` once held, `false` when refused.
 */
export const holdWithUndo = async ({
  kind,
  targetId,
  payload,
  message,
  invalidate,
  quietRefusal = false,
  onRefused,
  onUndone,
  onTakenBack,
  onSettled,
  action,
}: {
  kind: HeldActionKind;
  /** The id the direct endpoint takes in its path. */
  targetId: string;
  /** Exactly the body the direct endpoint takes; left out when it takes none. */
  payload?: Record<string, unknown>;
  /** What just happened, in the past tense: "Approved". */
  message: string;
  /** Re-reads what the kind changes for the reader. */
  invalidate: Invalidate;
  /** The caller shows a refusal itself (a window with its own red line), so no card slides in. */
  quietRefusal?: boolean;
  /** The server refused it: the refusal, for a caller that words it on its own line. */
  onRefused?: (result: ActionResult<unknown>) => void;
  /** Undo was pressed: a caller that hid the answered item brings it back. */
  onUndone?: () => void;
  /**
   * The server answered the Undo and the lists were read again. Until then it still leaves the answered item out, so a
   * caller that reads the list itself waits for this.
   */
  onTakenBack?: () => void;
  /**
   * The moment has passed and the lists were read again, whether the server applied it or refused it: a caller that drew
   * the answer ahead of the server lets go of it here, so a refused one is back on the screen.
   */
  onSettled?: () => void;
  /** A second action on the toast, before Undo: pressing it applies the answer now, then runs. */
  action?: { label: string; onClick: () => void };
}): Promise<boolean> => {
  // An answer that gives an administrator's right asks who it is, as the direct call would.
  const held = await call(() =>
    withStepUpAction(() => holdActionAction(payload === undefined ? { kind, targetId } : { kind, targetId, payload })),
  );
  if (held === null) return false;
  if (held.status !== ActionStatus.SUCCESS || !held.data) {
    if (!quietRefusal) showActionError(held);
    onRefused?.(held);
    return false;
  }
  const { id, windowMs } = held.data;

  let settled = false;
  const settle = () => {
    if (settled) return false;
    settled = true;
    clearTimeout(timer);
    return true;
  };

  const readAgain = () =>
    setTimeout(() => void refresh(invalidate).then(() => onSettled?.()), APPLIED_SETTLE_MS);

  /** While the keyboard is on the card the server waits; once it leaves, the reader has the ordinary moment again. */
  const onKeyboardFocus = (on: boolean) => {
    if (settled) return;
    clearTimeout(timer);
    if (on) {
      void call(() => waitHeldActionAction(id));
      return;
    }
    // Closing the card applies it now, as the reader's own × does.
    timer = setTimeout(() => toast.dismiss(toastId), UNDO_WINDOW_MS);
  };

  const toastId = toast.custom(
    (ownId) => (
      <UndoCard
        message={message}
        onKeyboardFocus={onKeyboardFocus}
        action={
          action && {
            label: action.label,
            onClick: () => {
              // Applied first, so what it opens already shows the answer.
              if (!settle()) {
                action.onClick();
                return;
              }
              toast.dismiss(ownId);
              void (async () => {
                const result = await call(() => applyHeldActionAction(id));
                if (result !== null && refusedOtherThanTooLate(result)) showActionError(result);
                else action.onClick();
                await refresh(invalidate);
                onSettled?.();
              })();
            },
          }
        }
        onUndo={() => {
          if (!settle()) return;
          toast.dismiss(ownId);
          onUndone?.();
          void (async () => {
            const result = await call(() => cancelHeldActionAction(id));
            // A 409 reads "Already applied" from the catalogue — the one refusal an Undo can meet that is not a fault.
            if (result !== null && result.status !== ActionStatus.SUCCESS) showActionError(result);
            await refresh(invalidate);
            onTakenBack?.();
          })();
        }}
      />
    ),
    {
      duration: Infinity,
      // The reader closed it: apply now. Too late to matter (already applied) is not worth a word.
      onDismiss: () => {
        if (!settle()) return;
        void (async () => {
          const result = await call(() => applyHeldActionAction(id));
          if (result !== null && refusedOtherThanTooLate(result)) showActionError(result);
          readAgain();
        })();
      },
    },
  );

  // The server's moment: the toast goes, and the server applies it on its own.
  // Read by `settle` only from the toast's handlers, which cannot run before this line.
  let timer = setTimeout(() => {
    if (!settle()) return;
    toast.dismiss(toastId);
    readAgain();
  }, windowMs);

  // Not waited for: a caller draws the answer once this resolves, and an Undo pressed before that would be drawn over.
  void refresh(invalidate);
  return true;
};
