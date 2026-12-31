"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Label } from "@/components/desact/label";
import { Textarea } from "@/components/desact/textarea";
import { FormError } from "@/components/feedback/FormError";
import { ActionStatus } from "@/components/models/ActionStatus";
import { OptionalMark } from "@/components/ui/RequiredLabel";
import { useRefreshPerson } from "@/components/modules/organization/modules/profile/hooks/useUserEmployments";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import { declineProfileChangesAction } from "../actions";
import { useInvalidateProfileChanges } from "../hooks";

const COMMENT_MAX = 1000;

/** The confirm of a decline, wherever it is pressed: it stays open while it runs and while it fails. */
export const DeclineChangeDialog: React.FC<{
  userId: string;
  firstName: string;
  /** The field, or the fields together, as inside a sentence. */
  what: string;
  /** What was asked for, under the title. */
  value?: React.ReactNode;
  ids: string[];
  onClose: () => void;
  onDeclined?: () => void;
}> = ({ userId, firstName, what, value, ids, onClose, onDeclined }) => {
  const t = useTranslations("profileChanges");
  const tCommon = useTranslations("common");
  const refreshPerson = useRefreshPerson();
  const invalidate = useInvalidateProfileChanges();
  const [comment, setComment] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const commentId = React.useId();

  const decline = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const result = await declineProfileChangesAction({ ids, comment: comment.trim() || null });
      if (result.status !== ActionStatus.SUCCESS) {
        setError(result.errorMessage ?? null);
        return;
      }
      showSuccess(t("declinedToast", { name: firstName }));
      onDeclined?.();
      await Promise.all([refreshPerson(userId), invalidate()]);
      onClose();
    } catch (e) {
      setError(messageForError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
      <DialogContent size="sm" aria-describedby={undefined} className="gap-5">
        <DialogHeader className="gap-3">
          <DialogTitle className="font-heading">{t("decline.title", { name: firstName, what })}</DialogTitle>
          {value != null && <div className="min-w-0 text-body text-secondary [overflow-wrap:anywhere]">{value}</div>}
        </DialogHeader>
        <form noValidate className="grid gap-5" onSubmit={(e) => { e.preventDefault(); void decline(); }}>
          <div>
            <Label htmlFor={commentId} className="mb-1.5 gap-1.5 text-label font-medium text-secondary">
              {t("decline.comment")}<OptionalMark />
            </Label>
            <Textarea
              maxLength={COMMENT_MAX}
              id={commentId}
              autoFocus
              className="min-h-14"
              rows={2}
              placeholder={t("decline.placeholder", { name: firstName })}
              value={comment}
              onChange={(e) => setComment(e.currentTarget.value)}
              onKeyDown={(e) => {
                // Enter alone is a new line in the comment.
                if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey)) return;
                e.preventDefault();
                void decline();
              }}
              disabled={busy}
            />
          </div>
          <FormError message={error} />
          <DialogFooter>
            <DialogCancel variant="ghost" onClick={onClose} disabled={busy}>{tCommon("actions.cancel")}</DialogCancel>
            <Button type="submit" variant="destructive-confirm" loading={busy}>{t("asks.decline")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
