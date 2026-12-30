"use client";

import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useRefreshPerson } from "@/components/modules/organization/modules/profile/hooks/useUserEmployments";
import { showActionError, showError, showSuccess } from "@/lib/errors/errorToast";
import type { ActionResult } from "@/lib/errors/withActionError";
import { approveProfileChangesAction, takeBackProfileChangeAction } from "../actions";
import { useInvalidateProfileChanges } from "./useProfileChanges";

/**
 * Approving and taking back, each at once. A refusal reads the changes again too: whoever was faster has already
 * decided, and the buttons go. Resolves whether it went through.
 */
export const useAnswerProfileChanges = () => {
  const t = useTranslations("profileChanges");
  const refreshPerson = useRefreshPerson();
  const invalidate = useInvalidateProfileChanges();
  const [busy, setBusy] = useState(false);

  const run = useCallback(async (userId: string, action: () => Promise<ActionResult<void>>, refused?: string): Promise<boolean> => {
    setBusy(true);
    try {
      const result = await action();
      const done = result.status === ActionStatus.SUCCESS;
      if (!done) showActionError(refused && (result.unexpected || !result.code) ? { ...result, errorMessage: refused } : result);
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
    approve: async (userId: string, ids: string[]) => {
      const done = await run(userId, () => approveProfileChangesAction(ids), t("approveFailed"));
      if (done) showSuccess(t("approved"));
      return done;
    },
    takeBack: (userId: string, id: string) => run(userId, () => takeBackProfileChangeAction(id)),
  };
};
