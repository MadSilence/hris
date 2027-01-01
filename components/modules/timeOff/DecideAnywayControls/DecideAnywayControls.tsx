"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { useApprovedLeaveText } from "@/components/modules/timeOff/lib/useApproveLeave";
import { useInvalidateLeave } from "@/components/modules/timeOff/lib/useInvalidateLeave";
import { useRejectAnyway } from "@/components/modules/timeOff/requests/hooks/useRejectAnyway";
import { DeclineLeaveDialog, type DeclineTarget } from "@/components/modules/timeOff/DeclineLeaveDialog";

type Props = {
  requestId: string;
  /** The request as the Decline window names it: "Decline Adaeze’s time off?", the policy and the dates. */
  target: Omit<DeclineTarget, "requestId">;
  /** The first name of the approver the request waits on ("Kasper hasn’t answered yet"); null when not known. */
  waitingOn?: string | null;
  /** Called after the decision went through, for the caller to refresh or close what it shows. */
  onDecided?: () => void | Promise<unknown>;
  /** A refusal of Approve, which has no window of its own to show it in. */
  onError?: (message: string) => void;
  /** It breaks a rule of its policy: the main button says "Approve anyway". */
  againstPolicy?: boolean;
  /** Set when the reader may also change the dates. */
  onEdit?: () => void;
};

/**
 * An administrator deciding instead of the approver waited on. Shown only where the backend said the reader may
 * (`canDecideAnyway`); the backend checks again and journals it as an override.
 */
export const DecideAnywayControls: React.FC<Props> = ({ requestId, target, waitingOn, onDecided, onError, againstPolicy = false, onEdit }) => {
  const tLeave = useTranslations("leave");
  const reject = useRejectAnyway();
  const approvedText = useApprovedLeaveText();
  const invalidateLeave = useInvalidateLeave();
  const [holding, setHolding] = useState(false);
  const busy = reject.isPending || holding;
  const [declineOpen, setDeclineOpen] = useState(false);
  const [notifyApprovers, setNotifyApprovers] = useState(false);

  const approve = async () => {
    setHolding(true);
    try {
      const held = await holdWithUndo({
        kind: "TIME_OFF_APPROVE_ANYWAY",
        targetId: requestId,
        payload: { notifyApprovers, version: target.version ?? undefined },
        message: approvedText(target.firstName),
        invalidate: invalidateLeave,
        quietRefusal: true,
        onRefused: (refused) => {
          onError?.(refused.errorMessage ?? fallbackErrorMessage());
          void invalidateLeave();
        },
      });
      if (held) await onDecided?.();
    } finally {
      setHolding(false);
    }
  };

  return (
    <>
      <p className="w-full text-label font-normal text-secondary">
        {waitingOn?.trim()
          ? tLeave("full.waitingOn", { name: waitingOn.trim() })
          : tLeave("full.waitingOnPlain")}
      </p>
      <label className="flex cursor-pointer items-center gap-2 text-label font-normal text-secondary">
        <Checkbox checked={notifyApprovers} disabled={busy} onCheckedChange={(v) => setNotifyApprovers(v === true)} />
        {tLeave("full.tellApprovers")}
      </label>
      <span className="ml-auto flex items-center gap-2">
        {onEdit ? (
          <Button type="button" variant="ghost" disabled={busy} onClick={onEdit}>
            {tLeave("full.editDates")}
          </Button>
        ) : null}
        <Button type="button" variant="secondary" disabled={busy} onClick={() => setDeclineOpen(true)}>
          {tLeave("full.decline")}
        </Button>
        <Button type="button" variant="approve" loading={busy && !declineOpen} onClick={() => void approve()}>
          {againstPolicy ? tLeave("full.approveAnyway") : tLeave("full.approve")}
        </Button>
      </span>

      <DeclineLeaveDialog
        target={declineOpen ? { requestId, ...target } : null}
        onClose={() => setDeclineOpen(false)}
        submit={(comment) => reject.mutateAsync({ requestId, comment, version: target.version })}
        onDeclined={onDecided}
      />
    </>
  );
};
