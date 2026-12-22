"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ActionStatus } from "@/components/models/ActionStatus";
import {
  archiveTemplateAction,
  deleteTemplateAction,
  duplicateTemplateAction,
} from "@/components/modules/lifecycle/actions/lifecycleActions";
import { ArchiveConsequencesNotice, useArchiveImpact } from "@/components/modules/archive";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import type { TemplateSummary } from "@/models/lifecycle";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";

type Props = {
  open: boolean;
  template: Pick<TemplateSummary, "id" | "name" | "ongoingCount"> | null;
  onCancelAction: () => void;
  /** The action went through; the dialog waits for it before it lets go of its button. */
  onDoneAction: () => Promise<void> | void;
};

/** Archiving a template, asked the same way from its card and from its editor. A refusal stays in the dialog. */
export const ArchiveTemplateDialog: React.FC<Props & { hasUnsavedChanges?: boolean }> = ({
  open, template, hasUnsavedChanges = false, onCancelAction, onDoneAction,
}) => {
  const t = useTranslations("lifecycle.lifecyclePage.templateCard");
  const tCommon = useTranslations("common");
  const impact = useArchiveImpact("lifecycle/templates", template?.id ?? null, open);
  return (
    <ConfirmActionModal
      isOpen={open}
      confirmDisabled={impact.isLoading}
      title={t("archiveTitle", { name: template?.name ?? "" })}
      description={t("archiveBody", { count: template?.ongoingCount ?? 0 })}
      confirmLabel={tCommon("actions.archive")}
      onCancelAction={onCancelAction}
      onRunAction={async () => {
        if (!template) return null;
        const res = await archiveTemplateAction(template.id);
        if (res.status !== ActionStatus.SUCCESS) return res.errorMessage ?? fallbackErrorMessage();
        await onDoneAction();
        return null;
      }}
    >
      {hasUnsavedChanges && <p>{t("archiveUnsaved")}</p>}
      <ArchiveConsequencesNotice
        automations={impact.data?.automations}
        isLoading={impact.isLoading}
        isError={impact.isError}
      />
    </ConfirmActionModal>
  );
};

/** Deleting a template no process ever used, asked the same way from its card and from its editor. */
export const DeleteTemplateDialog: React.FC<Props> = ({ open, template, onCancelAction, onDoneAction }) => {
  const t = useTranslations("lifecycle.lifecyclePage.templateCard");
  const tCommon = useTranslations("common");
  const impact = useArchiveImpact("lifecycle/templates", template?.id ?? null, open);
  return (
    <ConfirmActionModal
      isOpen={open}
      confirmDisabled={impact.isLoading}
      title={t("deleteTitle", { name: template?.name ?? "" })}
      description={t("deleteBody")}
      confirmLabel={tCommon("actions.delete")}
      destructive
      onCancelAction={onCancelAction}
      onRunAction={async () => {
        if (!template) return null;
        const res = await deleteTemplateAction(template.id);
        if (res.status !== ActionStatus.SUCCESS) return res.errorMessage ?? fallbackErrorMessage();
        await onDoneAction();
        return null;
      }}
    >
      <ArchiveConsequencesNotice
        automations={impact.data?.automations}
        isLoading={impact.isLoading}
        isError={impact.isError}
      />
    </ConfirmActionModal>
  );
};

/** Duplicating a template, asked the same way from its card and from its editor. */
export const DuplicateTemplateDialog: React.FC<
  Pick<Props, "open" | "onCancelAction"> & {
    template: Pick<TemplateSummary, "id" | "name"> | null;
    onDoneAction: (copyId: string) => Promise<void> | void;
  }
> = ({ open, template, onCancelAction, onDoneAction }) => {
  const t = useTranslations("lifecycle.lifecyclePage.templateCard");
  const tCommon = useTranslations("common");
  return (
    <ConfirmActionModal
      isOpen={open}
      title={t("duplicateTitle", { name: template?.name ?? "" })}
      description={t("duplicateBody")}
      confirmLabel={tCommon("actions.duplicate")}
      onCancelAction={onCancelAction}
      onRunAction={async () => {
        if (!template) return null;
        const res = await duplicateTemplateAction(template.id);
        if (res.status !== ActionStatus.SUCCESS || !res.data) return res.errorMessage ?? fallbackErrorMessage();
        await onDoneAction(res.data.id);
        return null;
      }}
    />
  );
};
