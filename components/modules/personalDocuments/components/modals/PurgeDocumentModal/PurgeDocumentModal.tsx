"use client";

import { FC } from "react";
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

export interface PurgeDocumentModalProps {
  isOpen: boolean;
  isLoading?: boolean;
  documentName?: string;
  /** How many files, when a selection is deleted. */
  many?: number;
  errorMessage?: string | null;
  onRequestCloseAction: () => void;
  onConfirmAction: () => void;
}

/** Asks before a file leaves the trash — the one action in the documents module that cannot be undone. */
export const PurgeDocumentModal: FC<PurgeDocumentModalProps> = ({
  isOpen,
  isLoading = false,
  documentName,
  many,
  errorMessage,
  onRequestCloseAction,
  onConfirmAction,
}) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isLoading) onRequestCloseAction();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {many === undefined
              ? t("documents.purge.title", { name: documentName ?? t("documents.deleteDocument.untitled") })
              : t("documents.purge.titleMany", { count: many })}
          </AlertDialogTitle>

          <AlertDialogDescription>
            {t("documents.purge.description", { many: String(many !== undefined && many !== 1) })}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <FormError message={errorMessage} />

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>{tCommon("actions.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            disabled={isLoading}
            // AlertDialogAction closes its dialog on click by default, which throws the failure
            // away before it can render.
            onClick={(event) => {
              event.preventDefault();
              onConfirmAction();
            }}
            destructive
          >
            {tCommon("actions.delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
