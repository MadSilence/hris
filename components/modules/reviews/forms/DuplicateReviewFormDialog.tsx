"use client";

import { useTranslations } from "next-intl";
import { ActionStatus } from "@/components/models/ActionStatus";
import { duplicateReviewFormAction } from "@/components/modules/reviews/actions/reviewFormActions";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";

type Props = {
  /** The form to copy; null keeps the dialog closed. */
  form: { id: string; name: string } | null;
  onCancelAction: () => void;
  /** The copy is made; the dialog waits for it before it lets go of its button. */
  onDoneAction: (copyId: string) => Promise<void> | void;
};

/** Duplicating a review form, asked the same way from the list and from the editor. */
export function DuplicateReviewFormDialog({ form, onCancelAction, onDoneAction }: Props) {
  const t = useTranslations("reviews");
  const tCommon = useTranslations("common");
  return (
    <ConfirmActionModal
      isOpen={form !== null}
      title={t("forms.duplicateDialog.title", { name: form?.name ?? "" })}
      description={t("forms.duplicateDialog.body")}
      confirmLabel={tCommon("actions.duplicate")}
      onCancelAction={onCancelAction}
      onRunAction={async () => {
        if (!form) return null;
        const res = await duplicateReviewFormAction(form.id);
        if (res.status !== ActionStatus.SUCCESS || !res.data) return res.errorMessage ?? fallbackErrorMessage();
        await onDoneAction(res.data.id);
        return null;
      }}
    />
  );
}
