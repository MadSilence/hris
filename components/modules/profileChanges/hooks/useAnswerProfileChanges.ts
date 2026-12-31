"use client";

import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useRefreshPerson } from "@/components/modules/organization/modules/profile/hooks/useUserEmployments";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { showActionError, showError } from "@/lib/errors/errorToast";
import type { ActionResult } from "@/lib/errors/withActionError";
import { takeBackProfileChangeAction } from "../actions";
import { useInvalidateProfileChanges } from "./useProfileChanges";

/**
 * Approving, held with Undo, and taking back at once. A refusal reads the changes again too: whoever was faster has
 * already decided, and the buttons go. Resolves whether it went through.
 */
export const useAnswerProfileChanges = () => {
  const t = useTranslations("profileChanges");
  const refreshPerson = useRefreshPerson();
  const invalidate = useInvalidateProfileChanges();
  const [busy, setBusy] = useState(false);

  const run = useCallback(async (userId: string, action: () => Promise<ActionResult<void>>): Promise<boolean> => {
    setBusy(true);
    try {
      const result = await action();
      const done = result.status === ActionStatus.SUCCESS;
      if (!done) showActionError(result);
      await Promise.all([refreshPerson(userId), invalidate()]);
      return done;
    } catch (error) {
      showError(error);
      return false;
    } finally {
      setBusy(false);
    }
  }, [refreshPerson, invalidate]);

  return {
    busy,
    approve: async (
      { userId, firstName, what, ids }: { userId: string; firstName: string; what: string; ids: string[] },
      back: Pick<Parameters<typeof holdWithUndo>[0], "onUndone" | "onTakenBack" | "onSettled" | "onRefused"> = {},
    ): Promise<boolean> => {
      const invalidateAll = () => Promise.all([refreshPerson(userId), invalidate()]);
      setBusy(true);
      try {
        return await holdWithUndo({
          kind: "PROFILE_CHANGE_APPROVE",
          targetId: userId,
          payload: { ids },
          message: t("youApproved", { name: firstName, what }),
          invalidate: invalidateAll,
          ...back,
          quietRefusal: true,
          onRefused: (refused) => {
            const said = refused.unexpected || !refused.code ? { ...refused, errorMessage: t("approveFailed") } : refused;
            showActionError(said);
            back.onRefused?.(said);
            void invalidateAll();
          },
        });
      } finally {
        setBusy(false);
      }
    },
    takeBack: (userId: string, id: string) => run(userId, () => takeBackProfileChangeAction(id)),
  };
};
