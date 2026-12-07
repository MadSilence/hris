"use client";

import { useTranslations } from "next-intl";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { useInvalidateHub } from "../hooks";

/**
 * Remind {n}: **held on the server, not taken back** — the toast offers Undo until the server sends the reminders. An
 * empty list is everyone who has not agreed yet. `onSent` runs once the reminders are held.
 */
export const useRemind = () => {
  const t = useTranslations("hub");
  const invalidate = useInvalidateHub();
  return (pageId: string, userIds: string[], count: number, onSent?: () => void) =>
    void holdWithUndo({
      kind: "HUB_REMIND",
      targetId: pageId,
      payload: { userIds },
      message: t("manage.toasts.reminded", { count }),
      invalidate,
    }).then((held) => {
      if (held) onSent?.();
    });
};
