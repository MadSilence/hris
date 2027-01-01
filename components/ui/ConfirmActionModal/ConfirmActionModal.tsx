"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { FormError } from "@/components/feedback/FormError";
import { messageForError } from "@/lib/errors/errorMessages";
import { isSentToLogin } from "@/lib/errors/sentToLogin";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/desact/alert-dialog";

/** The caller runs the action and says how it stands. */
type Controlled = {
  onConfirmAction: () => void | Promise<unknown>;
  isLoading?: boolean;
  errorMessage?: string | null;
  onRunAction?: never;
};

/** The dialog runs it: resolves to the refusal to show, or null when done. */
type SelfRunning = {
  onRunAction: () => Promise<string | null>;
  onConfirmAction?: never;
  isLoading?: never;
  errorMessage?: never;
};

type Props = {
  isOpen: boolean;
  title: React.ReactNode;
  /** The question, in sentences: anything with a field in it goes to `children`. */
  description: React.ReactNode;
  /** The verb on the button: "Archive", "Delete", "Unassign", "Remove", "Duplicate". */
  confirmLabel: string;
  /** What the button says while it runs, when it is not the verb with an ellipsis. */
  busyLabel?: string;
  /** The way out, when the screen names it ("Keep it"); "Cancel" otherwise. */
  cancelLabel?: string;
  /** Red button and a warning icon. Archive is reversible, so it is not destructive. */
  destructive?: boolean;
  /**
   * Holds the confirm button while the dialog still asks what the action would touch, or while its choice is
   * incomplete. Cancel keeps working.
   */
  confirmDisabled?: boolean;
  /** The action cannot be done as things stand: the dialog only explains, and Cancel is its one button. */
  confirmHidden?: boolean;
  /** `simple`: the wide-margined window of a short question, 460 wide. `wide`: one that lists what it does, 620. */
  frame?: "default" | "simple" | "wide";
  onCancelAction: () => void;
  /** Anything besides the question (a reason field, say), rendered under the description. */
  children?: React.ReactNode;
} & (Controlled | SelfRunning);

/**
 * The confirmation for Archive, Delete, Unassign, Remove, Duplicate.
 *
 * **The dialog stays open while the action runs and while it fails.** Closing on click throws the refusal away before
 * it can be read.
 */
export const ConfirmActionModal: React.FC<Props> = ({
  isOpen,
  title,
  description,
  confirmLabel,
  busyLabel,
  cancelLabel,
  destructive = false,
  isLoading = false,
  confirmDisabled = false,
  confirmHidden = false,
  errorMessage,
  frame = "default",
  onConfirmAction,
  onRunAction,
  onCancelAction,
  children,
}) => {
  const t = useTranslations("common");
  const [running, setRunning] = React.useState(false);
  const [refusal, setRefusal] = React.useState<string | null>(null);
  const busy = isLoading || running;

  const confirm = async () => {
    if (!onRunAction) {
      void onConfirmAction();
      return;
    }
    setRunning(true);
    setRefusal(null);
    try {
      setRefusal(await onRunAction());
    } catch (error) {
      if (isSentToLogin(error)) throw error;
      setRefusal(messageForError(error));
    } finally {
      setRunning(false);
    }
  };

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (open || busy) return;
        setRefusal(null);
        onCancelAction();
      }}
    >
      <AlertDialogContent
        className={
          frame === "simple" ? "gap-0 rounded-simple-dialog p-8 sm:max-w-[460px]" : frame === "wide" ? "gap-7 p-7 sm:max-w-[620px]" : undefined
        }
      >
        <AlertDialogHeader className={frame === "simple" ? "gap-2" : undefined}>
          {/* Neutral, destructive or not: red belongs to the confirming button alone. */}
          <AlertDialogTitle className="break-words">{title}</AlertDialogTitle>
          {/* A div, so a question of several paragraphs is valid markup. */}
          <AlertDialogDescription asChild>
            <div className="space-y-2">{description}</div>
          </AlertDialogDescription>
        </AlertDialogHeader>

        {children}

        <FormError message={errorMessage ?? refusal} />

        <AlertDialogFooter className={frame === "simple" ? "mt-8" : undefined}>
          <AlertDialogCancel disabled={busy}>{cancelLabel ?? t("actions.cancel")}</AlertDialogCancel>
          {!confirmHidden && (
            <AlertDialogAction
              disabled={busy || confirmDisabled}
              // Kept mounted while the mutation runs; the caller closes it on success.
              onClick={(event) => {
                event.preventDefault();
                void confirm();
              }}
              destructive={destructive}
            >
              {busy ? (busyLabel ?? `${confirmLabel}…`) : confirmLabel}
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
