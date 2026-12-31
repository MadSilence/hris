"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { DocumentSendingDTO } from "@/api/modules/documentSendings/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Label } from "@/components/desact/label";
import { Textarea } from "@/components/desact/textarea";
import { FormError } from "@/components/feedback/FormError";
import { OptionalMark } from "@/components/ui/RequiredLabel";
import { showSuccess } from "@/lib/errors/errorToast";
import { cancelSendingAction } from "../actions";

/** The question before nobody else can sign; what is signed stays signed. */
export const CancelSendingDialog: React.FC<{
  sending: Pick<DocumentSendingDTO, "id" | "title" | "signed">;
  /** Those who have not signed. */
  waiting: number;
  onClose: () => void;
  onDone: () => void;
}> = ({ sending, waiting, onClose, onDone }) => {
  const t = useTranslations("documentSendings.cancel");
  const [comment, setComment] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const commentId = React.useId();

  const confirm = async () => {
    setBusy(true);
    const result = await cancelSendingAction({ id: sending.id, reason: comment.trim() || null });
    setBusy(false);
    if (result.status !== ActionStatus.SUCCESS) {
      setError(result.errorMessage ?? null);
      return;
    }
    showSuccess(t("done"));
    onDone();
  };

  return (
    <Dialog open onOpenChange={(next) => !next && !busy && onClose()}>
      <DialogContent className="gap-5 sm:max-w-[440px]" onOpenAutoFocus={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription className="truncate">{sending.title}</DialogDescription>
        </DialogHeader>
        <p className="text-body text-secondary">{t("body", { count: waiting, signed: sending.signed })}</p>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={commentId}>
            {t("comment")}<OptionalMark />
          </Label>
          <Textarea id={commentId} value={comment} placeholder={t("placeholder")} onChange={(e) => setComment(e.target.value)} />
        </div>
        <FormError message={error} />
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={onClose}>{t("keep")}</Button>
          <Button type="button" variant="destructive-confirm" loading={busy} onClick={() => void confirm()}>{t("confirm")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
