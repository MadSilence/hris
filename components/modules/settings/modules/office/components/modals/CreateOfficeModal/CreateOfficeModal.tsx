"use client";

import { useTranslations } from "next-intl";
import { FC, useState, useRef } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, } from "@/components/desact/dialog";
import { ConfirmCancelModal, submitFormIn } from "@/components/ui/ConfirmCancelModal";
import {
  CreateOfficeForm,
  CreateOfficeFormValues,
} from "@/components/modules/settings/modules/office/components/modals/CreateOfficeModal/CreateOfficeForm";

type Props = {
  isOpen: boolean;
  isLoading?: boolean;
  /** A refusal from the last attempt — rendered in the form, which stays open with it. */
  errorMessage?: string | null;
  fieldErrors?: Record<string, string> | null;
  initialValues?: Partial<CreateOfficeFormValues>;
  onConfirmAction: (submission: CreateOfficeFormValues) => void;
  onRequestCloseAction: () => void;
};

export const CreateOfficeModal: FC<Props> = ({
  isOpen,
  isLoading = false,
  errorMessage,
  fieldErrors,
  initialValues,
  onConfirmAction,
  onRequestCloseAction,
}) => {
  const t = useTranslations("structure.offices");
  const [isDirty, setIsDirty] = useState(false);
  const leaveFormRef = useRef<HTMLDivElement>(null);
  const [isConfirmCancelOpen, setIsConfirmCancelOpen] = useState(false);

  const requestClose = () => {
    if (isLoading) return;

    if (isDirty) {
      setIsConfirmCancelOpen(true);
      return;
    }

    onRequestCloseAction();
  };

  const confirmClose = () => {
    setIsConfirmCancelOpen(false);
    onRequestCloseAction();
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
            <DialogTitle>{t("create.title")}</DialogTitle>
            <DialogDescription>
              {t("create.description")}
            </DialogDescription>
          </DialogHeader>

          <CreateOfficeForm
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
