"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Label } from "@/components/desact/label";
import { Textarea } from "@/components/desact/textarea";
import { LEAVE_TEXT_MAX } from "@/components/modules/timeOff/lib/leaveText";
import { FormError } from "@/components/feedback/FormError";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { showSuccess } from "@/lib/errors/errorToast";
import { messageForError } from "@/lib/errors/errorMessages";
import { useRejectTimeOffRequest } from "@/components/modules/timeOff/requests/hooks/useRejectTimeOffRequest";
import { useInvalidateNotifications } from "@/components/modules/notifications/hooks/useNotifications";
import { OptionalMark } from "@/components/ui/RequiredLabel";
import { spanOf, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";
import type { TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";

export type DeclineTarget = {
  requestId: string;
  /** The version the reader saw: a request changed since is refused rather than declined unread. */
  version?: number | null;
  startDate: string;
  endDate: string;
  /** The parts of the first and last day, so the window writes "11 Dec, first half" or the hours. */
  startPart?: TimeOffDayPart | null;
  endPart?: TimeOffDayPart | null;
  fromHour?: number | null;
  toHour?: number | null;
  /** The policy as the reader sees it; absent, "Time off". */
  policyName?: string | null;
  policyColor?: string | null;
  /** The requester's first name: "Decline Rūta’s time off?", "Rūta sees it". */
  firstName?: string | null;
};

/**
 * The one Decline window for every place a request is declined. The window is the confirm; it stays open while it
 * runs and while it fails.
 */
export const DeclineLeaveDialog: React.FC<{
  target: DeclineTarget | null;
  onClose: () => void;
  /** After the decline went through, for the caller to refresh or close what it shows. */
  onDeclined?: () => void | Promise<unknown>;
  /** How the decline is sent when it is not the approver's own (an administrator goes over the chain). */
  submit?: (comment: string | undefined) => Promise<unknown>;
}> = ({ target, onClose, onDeclined, submit }) => {
  const t = useTranslations("leave");
  const tCommon = useTranslations("common");
  const tCalendar = useTranslations("calendar");
  const spanText = useLeaveSpanText();
  const reject = useRejectTimeOffRequest();
  const invalidateNotifications = useInvalidateNotifications();
  const [comment, setComment] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const pending = reject.isPending || submitting;
  const commentId = React.useId();
  const name = target?.firstName?.trim() || null;

  React.useEffect(() => {
    setComment("");
    setError(null);
  }, [target?.requestId]);

  const decline = async () => {
    if (!target || pending) return;
    setError(null);
    try {
      const text = comment.trim();
      if (submit) {
        setSubmitting(true);
        await submit(text || undefined);
      } else {
        await reject.mutateAsync({
          requestId: target.requestId,
          ...(text ? { comment: text } : {}),
          ...(target.version == null ? {} : { version: target.version }),
        });
      }
      invalidateNotifications();
      showSuccess(name ? t("full.declinedNamed", { name }) : t("full.declinedToast"));
      await onDeclined?.();
      onClose();
    } catch (e) {
      setError(messageForError(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={target !== null} onOpenChange={(open) => { if (!open && !pending) onClose(); }}>
      <DialogContent size="sm" aria-describedby={undefined} className="gap-5">
        <DialogHeader className="gap-3">
          <DialogTitle className="font-heading">
            {name ? t("decline.title", { name }) : t("decline.titlePlain")}
          </DialogTitle>
          {target ? (
            <p className="flex min-w-0 items-center gap-2 text-body text-secondary">
              <PolicyMarker color={target.policyName ? target.policyColor : null} />
              <span className="truncate">
                {t("decline.subline", {
                  policy: target.policyName || tCalendar("balances.fallbackName"),
                  dates: spanText(spanOf(target), { weekday: true }),
                })}
              </span>
            </p>
          ) : null}
        </DialogHeader>

        <form noValidate className="grid gap-5" onSubmit={(e) => { e.preventDefault(); void decline(); }}>
          <div>
            <Label htmlFor={commentId} className="mb-1.5 gap-1.5 text-label font-medium text-secondary">
              {t("decline.comment")}<OptionalMark />
            </Label>
            <Textarea
              maxLength={LEAVE_TEXT_MAX}
              id={commentId}
              autoFocus
              className="min-h-14"
              rows={2}
              placeholder={name ? t("decline.placeholder", { name }) : t("decline.placeholderPlain")}
              value={comment}
              onChange={(e) => setComment(e.currentTarget.value)}
              onKeyDown={(e) => {
                // Enter alone is a new line in the comment.
                if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey)) return;
                e.preventDefault();
                void decline();
              }}
              disabled={pending}
            />
          </div>

          <FormError message={error} />

          <DialogFooter>
            <DialogCancel variant="ghost" onClick={onClose} disabled={pending}>
              {tCommon("actions.cancel")}
            </DialogCancel>
            <Button type="submit" variant="destructive-confirm" loading={pending}>
              {t("full.decline")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
