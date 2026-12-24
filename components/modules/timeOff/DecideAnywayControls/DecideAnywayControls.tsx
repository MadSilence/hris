"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { showSuccess } from "@/lib/errors/errorToast";
import { messageForError } from "@/lib/errors/errorMessages";
import { useDecideAnyway } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useDecideAnyway";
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
  /** Approving takes the balance below zero: the main button says "Approve anyway". */
  short?: boolean;
  /** Set when the reader may also change the dates. */
  onEdit?: () => void;
};

/**
 * An administrator deciding instead of the approver waited on. Shown only where the backend said the reader may
 * (`canDecideAnyway`); the backend checks again and journals it as an override.
 */
export const DecideAnywayControls: React.FC<Props> = ({ requestId, target, waitingOn, onDecided, onError, short = false, onEdit }) => {
  const tLeave = useTranslations("leave");
  const decide = useDecideAnyway();
  const [declineOpen, setDeclineOpen] = useState(false);
  const [notifyApprovers, setNotifyApprovers] = useState(false);

  const approve = async () => {
    try {
      await decide.mutateAsync({ requestId, decision: "APPROVE", notifyApprovers });
      showSuccess(tLeave("full.approvedToast"));
      await onDecided?.();
    } catch (e) {
      onError?.(messageForError(e));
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
        <Checkbox checked={notifyApprovers} disabled={decide.isPending} onCheckedChange={(v) => setNotifyApprovers(v === true)} />
        {tLeave("full.tellApprovers")}
      </label>
      <span className="ml-auto flex items-center gap-2">
        {onEdit ? (
          <Button type="button" variant="ghost" disabled={decide.isPending} onClick={onEdit}>
            {tLeave("full.editDates")}
          </Button>
        ) : null}
        <Button type="button" variant="secondary" disabled={decide.isPending} onClick={() => setDeclineOpen(true)}>
          {tLeave("full.decline")}
        </Button>
        <Button type="button" variant="approve" loading={decide.isPending && !declineOpen} onClick={() => void approve()}>
          {short ? tLeave("full.approveAnyway") : tLeave("full.approve")}
        </Button>
      </span>

      <DeclineLeaveDialog
        target={declineOpen ? { requestId, ...target } : null}
        onClose={() => setDeclineOpen(false)}
        submit={(comment) => decide.mutateAsync({ requestId, decision: "REJECT", comment, version: target.version })}
        onDeclined={onDecided}
      />
    </>
  );
};
