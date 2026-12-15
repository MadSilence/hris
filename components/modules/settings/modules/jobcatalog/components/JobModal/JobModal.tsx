"use client";

import { FC, useState, useRef } from "react";
import { useTranslations } from "next-intl";
import { Briefcase01Icon, Copy01Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { ConfirmCancelModal, submitFormIn } from "@/components/ui/ConfirmCancelModal";
import {
  JobForm,
  JobFormValues,
} from "@/components/modules/settings/modules/jobcatalog/components/JobForm";
import { JobFamily, JobLevelGroup } from "@/models/job";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { InlineAlert } from "@/components/desact/alert";

export type JobModalMode = "create" | "edit" | "duplicate";

type Props = {
  isOpen: boolean;
  isLoading: boolean;
  mode: JobModalMode;
  initialValues?: Partial<JobFormValues>;
  families: JobFamily[];
  levelGroups: JobLevelGroup[];
  isLevelsLoading?: boolean;
  takenCodes?: string[];
  errorMessage?: string | null;
  onConfirmAction: (submission: JobFormValues) => void;
  onRequestCloseAction: () => void;
};

/** Duplicate is create with the source prefilled; only the code is left blank, as it is unique per company. */
const COPY = {
  create: {
    titleKey: "jobModal.create.title",
    descriptionKey: "jobModal.create.description",
    submitKey: "actions.add",
  },
  edit: {
    titleKey: "jobModal.edit.title",
    descriptionKey: "jobModal.edit.description",
    submitKey: "actions.save",
  },
  duplicate: {
    titleKey: "jobModal.duplicate.title",
    descriptionKey: "jobModal.duplicate.description",
    submitKey: "actions.add",
  },
} as const satisfies Record<JobModalMode, { titleKey: string; descriptionKey: string; submitKey: string }>;

const ICON: Record<JobModalMode, IconSvgElement> = {
  create: Briefcase01Icon,
  edit: PencilEdit02Icon,
  duplicate: Copy01Icon,
};

export const JobModal: FC<Props> = ({
  isOpen,
  isLoading,
  mode,
  initialValues,
  families,
  levelGroups,
  isLevelsLoading,
  takenCodes,
  errorMessage,
  onConfirmAction,
  onRequestCloseAction,
}) => {
  const t = useTranslations("structure.jobCatalog");
  const tCommon = useTranslations("common");
  const [isDirty, setIsDirty] = useState(false);
  const leaveFormRef = useRef<HTMLDivElement>(null);
  const [isConfirmCancelOpen, setIsConfirmCancelOpen] = useState(false);

  const copy = COPY[mode];
  const shownIcon = ICON[mode];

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
        <DialogContent ref={leaveFormRef} hideClose className="gap-5 sm:max-w-xl">
          <DialogHeader>
            <div className="flex items-center gap-3 text-left">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-popover bg-mist text-secondary">
                <Icon icon={shownIcon} />
              </span>
              <div className="space-y-1">
                <DialogTitle>{t(copy.titleKey)}</DialogTitle>
                <DialogDescription>{t(copy.descriptionKey)}</DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {errorMessage && (
            <InlineAlert tone="declined">
              {errorMessage}
            </InlineAlert>
          )}

          <JobForm
            isLoading={isLoading}
            submitLabel={tCommon(copy.submitKey)}
            initialValues={initialValues}
            families={families}
            levelGroups={levelGroups}
            isLevelsLoading={isLevelsLoading}
            takenCodes={takenCodes}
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
