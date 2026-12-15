"use client";

import { useTranslations } from "next-intl";
import { FC, useState, useRef } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, } from "@/components/desact/dialog";
import { ConfirmCancelModal, submitFormIn } from "@/components/ui/ConfirmCancelModal";
import {
  CreateLegalEntityForm,
  CreateLegalEntityFormValues
} from "@/components/modules/settings/modules/legalEntity/components/modals/CreateLegalEntityModal/CreateLegalEntityForm";

type CreateLegalEntityModalProps = {
  isOpen: boolean;
  isLoading?: boolean;
  /** A refusal from the last attempt — rendered in the form, which stays open with it. */
  errorMessage?: string | null;
  fieldErrors?: Record<string, string> | null;
  initialValues?: Partial<CreateLegalEntityFormValues>;
  onConfirmAction: (submission: CreateLegalEntityFormValues) => void;
  onCancelAction: () => void;
};

export const CreateLegalEntityModal: FC<CreateLegalEntityModalProps> = ({
  isOpen,
  isLoading = false,
  errorMessage,
  fieldErrors,
  initialValues,
  onConfirmAction,
  onCancelAction,
}) => {
  const t = useTranslations("structure.legalEntities");
  const [isDirty, setIsDirty] = useState(false);
  const leaveFormRef = useRef<HTMLDivElement>(null);
  const [isConfirmCancelOpen, setIsConfirmCancelOpen] = useState(false);

  const requestClose = () => {
    if (isLoading) return;

    if (isDirty) {
      setIsConfirmCancelOpen(true);
      return;
    }

    onCancelAction();
  };

  const confirmClose = () => {
    setIsConfirmCancelOpen(false);
    onCancelAction();
  };

  return (
    <>
      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) requestClose();
        }}
      >
        <DialogContent ref={leaveFormRef}
          hideClose
          size="lg"
          className="overflow-hidden p-0"
        >
          <DialogHeader className="border-b border-divider bg-subtle/40 px-6 py-5">
            <DialogTitle>{t("list.add")}</DialogTitle>
            <DialogDescription>
              {t("create.description")}
            </DialogDescription>
          </DialogHeader>

          <CreateLegalEntityForm
            isLoading={isLoading}
            errorMessage={errorMessage}
            fieldErrors={fieldErrors}
            initialValues={initialValues}
            onCancelAction={requestClose}
            onDirtyChangeAction={setIsDirty}
            onSubmitAction={onConfirmAction}
          />
        </DialogContent>
      </Dialog>

      <ConfirmCancelModal
        onSaveAction={() => submitFormIn(leaveFormRef)}
        isOpen={isConfirmCancelOpen}
        onCancelAction={() => setIsConfirmCancelOpen(false)}
        onConfirmAction={confirmClose}
      />
    </>
  );
};
