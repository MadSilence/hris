"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/desact/alert-dialog";
import { Button } from "@/components/desact/button";
import { FormError } from "@/components/feedback/FormError";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { showSuccess } from "@/lib/errors/errorToast";
import type { TimeOffPolicy, TimeOffRequest } from "@/models/timeOff";
import { useCancelTimeOffRequest } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useCancelTimeOffRequest";
import { lengthOf, unitOf } from "@/components/modules/timeOff/lib/leaveWords";
import { spanOf, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";

export type CancelKind = "request" | "agreed" | "running" | "past";

const WORDS = {
  request: { title: "cancel.title", textOwn: "cancel.textOwn", textOther: "cancel.textOther", confirm: "cancel.confirm", done: "cancel.done" },
  agreed: { title: "cancel.agreed.title", textOwn: "cancel.agreed.textOwn", textOther: "cancel.agreed.textOther", confirm: "full.cancelTimeOff", done: "full.timeOffCanceled" },
  running: { title: "cancel.agreed.title", textOwn: "cancel.running.textOwn", textOther: "cancel.running.textOther", confirm: "full.cancelTimeOff", done: "full.timeOffCanceled" },
  past: { title: "cancel.past.title", textOwn: "cancel.past.textOwn", textOther: "cancel.past.textOther", confirm: "full.removeTimeOff", done: "cancel.past.done" },
} as const satisfies Record<CancelKind, Record<string, string>>;

/**
 * The confirm before a cancel that takes effect at once: a waiting request, somebody else's agreed leave, and leave
 * that is over, which is removed. The approver is deliberately not named — who approves is seen only by the people in
 * that approval.
 */
export const CancelLeaveRequestDialog: React.FC<{
  request: Pick<TimeOffRequest, "id" | "userId" | "startDate" | "endDate" | "requestedAmount"> | null;
  policy: TimeOffPolicy | undefined;
  /** The reader's own request — "your balance". */
  own: boolean;
  /** The requester's first name, for somebody else's request. */
  firstName?: string | null;
  workingDays?: boolean;
  /** What is being cancelled; a waiting request by default. */
  kind?: CancelKind;
  onClose: () => void;
  onCanceled?: () => void;
}> = ({ request, policy, own, firstName, workingDays, kind = "request", onClose, onCanceled }) => {
  const t = useTranslations("leave");
  const tCalendar = useTranslations("calendar");
  const spanText = useLeaveSpanText();
  const cancel = useCancelTimeOffRequest();
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => setError(null), [request?.id]);

  const confirm = async () => {
    if (!request) return;
    setError(null);
    try {
      await cancel.mutateAsync({ requestId: request.id, userId: request.userId, cancellationReason: null });
      showSuccess(t(WORDS[kind].done));
      onCanceled?.();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : tCalendar("requests.errors.cancel"));
    }
  };

  return (
    <AlertDialog open={request !== null} onOpenChange={(open) => { if (!open && !cancel.isPending) onClose(); }}>
      <AlertDialogContent className="sm:max-w-[440px]">
        <AlertDialogHeader className="gap-3">
          <AlertDialogTitle>{t(WORDS[kind].title)}</AlertDialogTitle>
          {request ? (
            <p className="flex flex-wrap items-center gap-x-2 text-body text-primary">
              <PolicyMarker color={policy?.color} />
              <span className="font-semibold">{policy?.name ?? tCalendar("balances.fallbackName")}</span>
              <span>
                · {spanText(spanOf(request), { weekday: true })} ·{" "}
                {lengthOf(t, request.requestedAmount, unitOf(policy, workingDays) === "hours" ? "hours" : "days")}
              </span>
            </p>
          ) : null}
          <AlertDialogDescription>
            {own || !firstName ? t(WORDS[kind].textOwn) : t(WORDS[kind].textOther, { name: firstName })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <FormError message={error} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={cancel.isPending}>{t("cancel.keep")}</AlertDialogCancel>
          <Button type="button" variant="destructive-confirm" loading={cancel.isPending} onClick={() => void confirm()}>
            {t(WORDS[kind].confirm)}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
