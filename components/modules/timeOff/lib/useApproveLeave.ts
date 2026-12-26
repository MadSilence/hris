"use client";

import { useCallback } from "react";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { useInvalidateLeaveAnswer } from "./useInvalidateLeaveAnswer";

type HoldOptions = Omit<Parameters<typeof holdWithUndo>[0], "kind" | "targetId" | "payload" | "invalidate">;

export type LeaveApproval = {
  requestId: string;
  /** The version its reader saw. Left out, the server takes the one the request has when the answer is held. */
  version?: number | null;
  /** The reader was told it takes the balance below zero, and approves all the same. */
  acceptShortBalance: boolean;
};

/** Approves leave, held with Undo. Resolves `true` once held, `false` when refused. */
export const useApproveLeave = () => {
  const invalidateLeave = useInvalidateLeaveAnswer();
  return useCallback(
    (
      { requestId, version, acceptShortBalance }: LeaveApproval,
      { alsoInvalidate, ...options }: HoldOptions & { alsoInvalidate?: () => unknown },
    ) =>
      holdWithUndo({
        ...options,
        kind: "TIME_OFF_APPROVE",
        targetId: requestId,
        payload: { version, acceptShortBalance },
        invalidate: alsoInvalidate ? () => Promise.all([invalidateLeave(), alsoInvalidate()]) : invalidateLeave,
      }),
    [invalidateLeave],
  );
};
