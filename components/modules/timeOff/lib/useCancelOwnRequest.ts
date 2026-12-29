"use client";

import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { useInvalidateLeave } from "./useInvalidateLeave";

type HoldOptions = Omit<Parameters<typeof holdWithUndo>[0], "kind" | "targetId" | "payload" | "invalidate" | "message">;

/** Cancels the reader's own waiting request, held with Undo: the approver hears nothing of one taken back. */
export const useCancelOwnRequest = () => {
  const t = useTranslations("leave");
  const invalidateLeave = useInvalidateLeave();

  return useCallback(
    (requestId: string, { alsoInvalidate, ...options }: HoldOptions & { alsoInvalidate?: () => unknown } = {}) =>
      holdWithUndo({
        ...options,
        kind: "TIME_OFF_REQUEST_CANCEL",
        targetId: requestId,
        message: t("cancel.done"),
        invalidate: alsoInvalidate ? () => Promise.all([invalidateLeave(), alsoInvalidate()]) : invalidateLeave,
      }),
    [t, invalidateLeave],
  );
};
