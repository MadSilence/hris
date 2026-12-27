"use client";

import { FC, useState, useRef } from "react";
import { useTranslations } from "next-intl";
import { FormError } from "@/components/feedback/FormError";
import { ConfirmCancelModal, useConfirmDiscard, submitFormIn } from "@/components/ui/ConfirmCancelModal";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, } from "@/components/desact/dialog";
import type { DocumentVisibility } from "@/api/modules/documents/dto";
import {
  CategoryOption,
  FolderOption,
  UploadDocumentForm,
  UploadDocumentFormValues,
  type UploadFileStatus,
} from "@/components/modules/organization/modules/profile/modules/personalDocuments/components/modals/UploadDocumentForm";

export interface UploadDocumentModalProps {
  isOpen: boolean;
  isLoading?: boolean;
  folders: FolderOption[];
  categories?: CategoryOption[];
  defaultFolderId?: string;
  defaultVisibility?: DocumentVisibility;
  /** Files dropped before it opened. */
  initialFiles?: File[];
  /** Each file's progress while it uploads. */
  statuses?: Record<string, UploadFileStatus>;
  /** Kept in the dialog rather than the console — a failed upload is otherwise silent. */
  errorMessage?: string | null;
  onCancelAction: () => void;
  onConfirmAction: (values: UploadDocumentFormValues, current: () => UploadDocumentFormValues) => void;
  /** Whose documents — "To Reza Karimi's documents"; null on one's own tab ("To your documents"). */
  personName?: string | null;
  /** "Hidden from Reza" / "Visible to Reza". */
  personFirstName?: string | null;
}

export const UploadDocumentModal: FC<UploadDocumentModalProps> = ({
  isOpen,
  isLoading = false,
  folders,
  categories,
  defaultFolderId,
  defaultVisibility,
  initialFiles,
  statuses,
  errorMessage,
  onCancelAction,
  onConfirmAction,
  personName,
  personFirstName,
}) => {
  const t = useTranslations("organization");

  const [isDirty, setIsDirty] = useState(false);
  const leaveFormRef = useRef<HTMLDivElement>(null);
  const discard = useConfirmDiscard({ dirty: isDirty, onClose: onCancelAction });
  // What is in stays in, the rest is not sent: only a draft that was never sent asks before it goes.
  const sent = Object.keys(statuses ?? {}).length > 0;
  const requestClose = isLoading || sent ? onCancelAction : discard.requestClose;

  return (
    <>
      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) requestClose();
        }}
      >
        <DialogContent ref={leaveFormRef} className="sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle>{t("documents.upload.title")}</DialogTitle>
            <DialogDescription>
              {personName ? t("documents.upload.toPerson", { name: personName }) : t("documents.upload.toOwn")}
            </DialogDescription>
          </DialogHeader>

          <FormError message={errorMessage} />

          <UploadDocumentForm
            isLoading={isLoading}
            folders={folders}
            categories={categories}
            defaultFolderId={defaultFolderId}
            defaultVisibility={defaultVisibility}
            initialFiles={initialFiles}
            statuses={statuses}
            personFirstName={personFirstName}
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
