"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { FormError } from "@/components/feedback/FormError";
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

/**
 * The confirmation for Archive, Delete, Unassign, Remove, Duplicate.
 *
 * **The dialog stays open while the action runs and while it fails.** Closing on click throws the refusal away before
 * it can be read.
 */
export const ConfirmActionModal: React.FC<{
  isOpen: boolean;
  title: string;
  description: React.ReactNode;
  /** The verb on the button: "Archive", "Delete", "Unassign", "Remove", "Duplicate". */
  confirmLabel: string;
  /** The way out, when the screen names it ("Keep it"); "Cancel" otherwise. */
  cancelLabel?: string;
  /** Red button and a warning icon. Archive is reversible, so it is not destructive. */
  destructive?: boolean;
  isLoading?: boolean;
  errorMessage?: string | null;
  onConfirmAction: () => void | Promise<unknown>;
  onCancelAction: () => void;
  /** Anything besides the question (a reason field, say), rendered under the description: a paragraph cannot hold a field. */
  children?: React.ReactNode;
}> = ({
  isOpen,
  title,
  description,
  confirmLabel,
  cancelLabel,
  destructive = false,
  isLoading = false,
  errorMessage,
  onConfirmAction,
  onCancelAction,
  children,
}) => {
  const t = useTranslations("common");
  return (
  <AlertDialog
    open={isOpen}
    onOpenChange={(open) => {
      if (!open && !isLoading) onCancelAction();
    }}
  >
    <AlertDialogContent>
      <AlertDialogHeader>
        {/* Neutral, destructive or not: red belongs to the confirming button alone. */}
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription>{description}</AlertDialogDescription>
      </AlertDialogHeader>

      {children}

      <FormError message={errorMessage} />

      <AlertDialogFooter>
        <AlertDialogCancel disabled={isLoading}>{cancelLabel ?? t("actions.cancel")}</AlertDialogCancel>
        <AlertDialogAction
          disabled={isLoading}
          // Kept mounted while the mutation runs; the caller closes it on success.
          onClick={(event) => {
            event.preventDefault();
            void onConfirmAction();
          }}
          destructive={destructive}
        >
          {isLoading ? `${confirmLabel}…` : confirmLabel}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
  );
};
