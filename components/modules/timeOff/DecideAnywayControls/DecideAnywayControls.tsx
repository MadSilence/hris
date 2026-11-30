"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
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
};

/**
 * An administrator deciding instead of the approver waited on (DECISIONS.md § "Owner decisions of 2026-10-16",
 * item 6; the designers' QA29, approved by Ulia 30 Nov): the approver's own footer (Q30c) — Decline · Approve on the
 * right — under one quiet line, "Kasper hasn’t answered yet. You can decide instead." Approve acts at once ("Time off
 * approved"); Decline opens the one Decline window (AQ-13) with its optional comment ("Time off declined"). The word
 * "Reject" is never shown. Shown only where the backend said the reader may (`canDecideAnyway`); the backend checks
 * again and journals it as an override.
 */
export const DecideAnywayControls: React.FC<Props> = ({ requestId, target, waitingOn, onDecided, onError }) => {
  const t = useTranslations("timeOff");
  const tLeave = useTranslations("leave");
  const decide = useDecideAnyway();
  const [declineOpen, setDeclineOpen] = useState(false);

  const approve = async () => {
    try {
      await decide.mutateAsync({ requestId, decision: "APPROVE" });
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
          ? t("decision.anyway.waitingOn", { name: waitingOn.trim() })
          : t("decision.anyway.waitingOnPlain")}
      </p>
      <span className="ml-auto flex items-center gap-2">
        <Button type="button" variant="secondary" disabled={decide.isPending} onClick={() => setDeclineOpen(true)}>
          {tLeave("full.decline")}
        </Button>
        <Button type="button" variant="approve" loading={decide.isPending && !declineOpen} onClick={() => void approve()}>
          {tLeave("full.approve")}
        </Button>
      </span>

      <DeclineLeaveDialog
        target={declineOpen ? { requestId, ...target } : null}
        onClose={() => setDeclineOpen(false)}
        submit={(comment) => decide.mutateAsync({ requestId, decision: "REJECT", comment })}
        onDeclined={onDecided}
      />
    </>
  );
};
