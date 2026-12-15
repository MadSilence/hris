"use client";

import { FC, useState } from "react";
import { useTranslations } from "next-intl";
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
import { SaveBeforeLeavingDialog } from "@/components/ui/SaveBeforeLeavingDialog";

type ConfirmCancelModalProps = {
  isOpen: boolean;
  title?: string;
  description?: string;
  cancelText?: string;
  confirmText?: string;
  onCancelAction: () => void;
  onConfirmAction: () => void;
  /**
   * A form that can be saved from here asks "Save your changes?" instead of offering only to discard. A promise keeps
   * the question open while it runs: `true` leaves through `onConfirmAction`, `false` goes back to the form, where the
   * refusal or the invalid field shows — behind the question nobody would see it. Anything else closes the question
   * and hands over to the form's own submit, which closes the form on success.
   */
  onSaveAction?: () => void | Promise<boolean>;
  /** What was changed, named in the save question. */
  changedName?: string;
};

export const ConfirmCancelModal: FC<ConfirmCancelModalProps> = ({
  isOpen,
  title,
  description,
  cancelText,
  confirmText,
  onCancelAction,
  onConfirmAction,
  onSaveAction,
  changedName,
}) => {
  const t = useTranslations("common");
  const [saving, setSaving] = useState(false);

  if (onSaveAction) {
    const save = async () => {
      const answer = onSaveAction();
      if (!(answer instanceof Promise)) {
        onCancelAction();
        return;
      }
      setSaving(true);
      let saved = false;
      try {
        saved = await answer;
      } catch {
        saved = false;
      }
      setSaving(false);
      if (saved) onConfirmAction();
      else onCancelAction();
    };
    return (
      <SaveBeforeLeavingDialog
        open={isOpen}
        name={changedName}
        saving={saving}
        onKeepEditing={onCancelAction}
        onDontSave={onConfirmAction}
        onSave={() => void save()}
      />
    );
  }

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onCancelAction();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title ?? t("confirmCancel.title")}</AlertDialogTitle>
          <AlertDialogDescription>{description ?? t("confirmCancel.description")}</AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>{cancelText ?? t("actions.keepEditing")}</AlertDialogCancel>

          <AlertDialogAction
            destructive
            onClick={onConfirmAction}
          >
            {confirmText ?? t("actions.discard")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
