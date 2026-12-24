"use client";

import { FC, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowExpand01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { FormError } from "@/components/feedback/FormError";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { TimeOffPolicy, TimeOffRequest } from "@/models/timeOff";
import { TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto";
import { useLeaveStatus } from "@/components/modules/timeOff/LeaveRequestDialog";
import { useInvalidateLeaveAnswer } from "@/components/modules/timeOff/lib/useInvalidateLeaveAnswer";
import { useLeaveRequestContext } from "@/components/modules/timeOff/lib/requestQuery";
import { lengthOf, requestUnitOf } from "@/components/modules/timeOff/lib/leaveWords";
import { spanOf, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";

/**
 * The compact card a leave pill opens: the policy and its status, ↗ to the request in full, the dates, the length and
 * the day back, the note, and **Decline** · **Approve** for the person it waits on. The length says "working days" by
 * the request's counting method.
 */
export const TimeOffRequestCard: FC<{
  request: TimeOffRequest;
  policy: TimeOffPolicy | undefined;
  /** "Mon 7 Dec" — the first working day after it. */
  /** None for a half day off: the person is in that same day. */
  backDate: string | null;
  awaitingYou: boolean;
  onOpenFull: () => void;
  onDecline: () => void;
  onDone: () => void;
}> = ({ request, policy, backDate, awaitingYou, onOpenFull, onDecline, onDone }) => {
  const t = useTranslations("leave");
  const tCalendar = useTranslations("calendar");
  const spanText = useLeaveSpanText();
  const statusOf = useLeaveStatus();
  const status = statusOf(request.status);
  const invalidateLeave = useInvalidateLeaveAnswer();
  const [holding, setHolding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const decides = awaitingYou && request.status === TimeOffRequestStatus.Pending;
  const short = useLeaveRequestContext(decides ? request.id : null, { staleTime: 30_000 }).data?.shortBalance === true;

  return (
    <div className="flex w-[300px] flex-col gap-1">
      <div className="flex items-center gap-2">
        <span className="flex min-w-0 flex-1 items-center gap-2 text-body text-secondary">
          <PolicyMarker color={policy?.color} />
          <span className="truncate">{policy?.name ?? tCalendar("balances.fallbackName")}</span>
        </span>
        <StatusBadge status={status.tone} label={status.label} />
        <Button type="button" variant="ghost" size="icon-sm" aria-label={t("month.open")} onClick={onOpenFull}
                className="-mr-1 text-tertiary">
          <Icon icon={ArrowExpand01Icon} size="sm" />
        </Button>
      </div>
      <p className="text-card-title text-primary">{spanText(spanOf(request), { weekday: true })}</p>
      <p className="text-body text-secondary">
        {backDate
          ? t("lengthBack", { length: lengthOf(t, request.requestedAmount, requestUnitOf(policy, request.countingMode)), date: backDate })
          : lengthOf(t, request.requestedAmount, requestUnitOf(policy, request.countingMode))}
      </p>
      {request.reason ? <p className="mt-1 text-body text-primary">{request.reason}</p> : null}
      {error ? <FormError message={error} className="mt-2" /> : null}
      {decides ? (
        <div className="mt-3 flex justify-end gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={onDecline} disabled={holding}>
            {t("full.decline")}
          </Button>
          <Button type="button" variant="approve" size="sm" loading={holding}
                  onClick={async () => {
                    setError(null);
                    setHolding(true);
                    const held = await holdWithUndo({
                      kind: "TIME_OFF_APPROVE",
                      targetId: request.id,
                      payload: { version: request.version, acceptShortBalance: short },
                      message: t("full.approvedToast"),
                      invalidate: invalidateLeave,
                      quietRefusal: true,
                      onRefused: (refused) => setError(refused.errorMessage ?? fallbackErrorMessage()),
                    });
                    setHolding(false);
                    if (held) onDone();
                  }}>
            {short ? t("full.approveAnyway") : t("full.approve")}
          </Button>
        </div>
      ) : null}
    </div>
  );
};
