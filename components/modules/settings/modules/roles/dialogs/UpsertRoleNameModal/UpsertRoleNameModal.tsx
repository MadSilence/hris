"use client";

import { FC, useState, useRef } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { FormError } from "@/components/feedback/FormError";
import { ConfirmCancelModal, useConfirmDiscard, submitFormIn } from "@/components/ui/ConfirmCancelModal";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, } from "@/components/desact/dialog";
import {
  UpsertRoleNameForm,
  UpsertRoleNameFormValues
} from "@/components/modules/settings/modules/roles/dialogs/UpsertRoleNameForm";

type Mode = "rename" | "duplicate";

export interface UpsertRoleNameModalProps {
  isOpen: boolean;
  isLoading?: boolean;
  errorMessage?: string;
  mode: Mode;
  initialName: string;
  initialDescription?: string;
  takenNames?: string[];
  onCancelAction: () => void;
  onConfirmAction: (values: UpsertRoleNameFormValues) => void | Promise<void>;
}

const copyByMode = (t: ReturnType<typeof useTranslations<"settings">>, tCommon: ReturnType<typeof useTranslations<"common">>) => ({
  rename: {
    title: t("roles.upsert.renameTitle"),
    description: undefined,
    submitText: tCommon("actions.save"),
  },
  duplicate: {
    title: t("roles.upsert.duplicateTitle"),
    description: t("roles.upsert.duplicateDescription"),
    submitText: t("roles.upsert.duplicateSubmit"),
  },
});

export const UpsertRoleNameModal: FC<UpsertRoleNameModalProps> = ({
  isOpen,
  isLoading = false,
  errorMessage,
  mode,
  initialName,
  initialDescription,
  takenNames = [],
  onCancelAction,
  onConfirmAction,
}) => {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const content = copyByMode(t, tCommon)[mode];

  const [isDirty, setIsDirty] = useState(false);
  const leaveFormRef = useRef<HTMLDivElement>(null);
  const discard = useConfirmDiscard({ dirty: isDirty, busy: isLoading, onClose: onCancelAction });
  const requestClose = discard.requestClose;

  return (
    <>
      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) requestClose();
        }}
      >
        <DialogContent ref={leaveFormRef} hideClose className={cn("sm:max-w-xl", mode === "rename" && "sm:max-w-[480px]")} {...(!content.description && { "aria-describedby": undefined })}>
          <DialogHeader>
            <DialogTitle>{content.title}</DialogTitle>

            {content.description && <DialogDescription>{content.description}</DialogDescription>}
          </DialogHeader>

          {errorMessage && (
            <FormError message={errorMessage} />
          )}

          <UpsertRoleNameForm
            isLoading={isLoading}
            initialName={initialName}
            initialDescription={initialDescription}
            // A duplicate carries the source description over untouched, so the field is only
            // offered when editing an existing role.
            showDescription={mode === "rename"}
            takenNames={takenNames}
            blockUnchanged={mode === "rename"}
            submitText={content.submitText}
            onCancelAction={requestClose}
            onDirtyChangeAction={setIsDirty}
            onSubmitAction={onConfirmAction}
          />
        </DialogContent>
      </Dialog>

      <ConfirmCancelModal {...discard.confirmProps} onSaveAction={() => submitFormIn(leaveFormRef)} />
    </>
  );
};
