"use client";

import { errorCodes } from "@/lib/errors/codes";
import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffRequestStatus";
import { internalApiClient } from "@/components/clients/apiClient";
import { showActionError } from "@/lib/errors/errorToast";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { TimeOffDecisionContext } from "@/models/timeOff";
import { timeOffDecisionQueryKey } from "./requestQuery";
import { useInvalidateLeave } from "./useInvalidateLeave";

type HoldOptions = Omit<Parameters<typeof holdWithUndo>[0], "kind" | "targetId" | "payload" | "invalidate" | "message">;

export type LeaveApproval = {
  requestId: string;
  /** The version its reader saw. Left out, the server takes the one the request has when the answer is held. */
  version?: number | null;
  /** The reader was told the balance does not cover it, and approves all the same. */
  acceptShortBalance: boolean;
  /** The same of any rule of the policy, the balance included. */
  acceptRuleBreaks: boolean;
  /** What the requester goes by; left out, taken from the request's context when the screen has read it. */
  name?: string | null;
};

/** The request is not pending any more, or changed since it was read. */
const ANSWERED_ELSEWHERE = new Set<string>([errorCodes.timeOffRequest.REQUEST_NOT_PENDING, errorCodes.timeOffRequest.REQUEST_CHANGED]);

/** "Approved Kanya’s time off", or without a name when nobody told us one. */
export const useApprovedLeaveText = () => {
  const t = useTranslations("leave");
  return useCallback((name?: string | null) => (name ? t("full.approvedNamed", { name }) : t("full.approvedToast")), [t]);
};

/** Approves leave, held with Undo. Resolves `true` once held, `false` when refused. */
export const useApproveLeave = () => {
  const t = useTranslations("leave");
  const queryClient = useQueryClient();
  const invalidateLeave = useInvalidateLeave();
  const approvedText = useApprovedLeaveText();

  return useCallback(
    (
      { requestId, version, acceptShortBalance, acceptRuleBreaks, name }: LeaveApproval,
      { alsoInvalidate, quietRefusal, onRefused, ...options }: HoldOptions & { alsoInvalidate?: () => unknown } = {},
    ) => {
      const known = name || queryClient.getQueryData<TimeOffDecisionContext>(timeOffDecisionQueryKey(requestId))?.requesterGivenName;
      const invalidate = alsoInvalidate ? () => Promise.all([invalidateLeave(), alsoInvalidate()]) : invalidateLeave;

      /** What the answer given elsewhere was; null when the request still waits or cannot be read. */
      const answeredText = async (): Promise<string | null> => {
        const now = await queryClient
          .fetchQuery({
            queryKey: timeOffDecisionQueryKey(requestId),
            queryFn: () => internalApiClient.get<TimeOffDecisionContext>(`/time-off/requests/${requestId}/decision-context`),
            staleTime: 0,
          })
          .catch(() => null);
        const who = now?.requesterGivenName || known;
        if (!now || !who) return null;
        switch (now.request.status) {
          case TimeOffRequestStatus.Rejected:
            return t("full.alreadyAnswered", { name: who, answer: "declined" });
          case TimeOffRequestStatus.Approved:
            return t("full.alreadyAnswered", { name: who, answer: "approved" });
          case TimeOffRequestStatus.Cancelled:
            return t("full.alreadyAnswered", { name: who, answer: "canceled" });
          default:
            return null;
        }
      };

      return holdWithUndo({
        ...options,
        kind: "TIME_OFF_APPROVE",
        targetId: requestId,
        payload: { version, acceptShortBalance, acceptRuleBreaks },
        message: approvedText(known),
        invalidate,
        quietRefusal: true,
        onRefused: (refused) =>
          void (async () => {
            const behind = Boolean(refused.code && ANSWERED_ELSEWHERE.has(refused.code));
            const words = behind ? await answeredText() : null;
            const said = words ? { ...refused, code: undefined, errorMessage: words } : refused;
            if (!quietRefusal) showActionError(said);
            onRefused?.(said);
            // The lists still hold what was refused: read again, the next press carries the new version.
            if (behind) void invalidate();
          })(),
      });
    },
    [t, queryClient, invalidateLeave, approvedText],
  );
};
