"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useInvalidateTimeOffPoliciesQuery } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";

/**
 * Archives a policy after the moment of Undo: archiving cancels people's waiting requests, which no unarchive gives
 * back, so Undo has to stop it before it happens. Resolves `true` once held; a refusal is `errorMessage`, for the dialog.
 */
export const useHoldPolicyArchive = () => {
  const t = useTranslations("timeOff");
  const invalidate = useInvalidateTimeOffPoliciesQuery();
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const archive = async (policy: { id: string; name: string }): Promise<boolean> => {
    setIsPending(true);
    setErrorMessage(null);
    try {
      return await holdWithUndo({
        kind: "TIME_OFF_POLICY_ARCHIVE",
        targetId: policy.id,
        message: t("policies.archive.done", { name: policy.name }),
        name: policy.name,
        invalidate,
        quietRefusal: true,
        onRefused: (result) => setErrorMessage(result.errorMessage ?? fallbackErrorMessage()),
      });
    } finally {
      setIsPending(false);
    }
  };

  return { archive, isPending, errorMessage, reset: () => setErrorMessage(null) };
};
