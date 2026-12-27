"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ActionStatus } from "@/components/models/ActionStatus";
import { withStepUpAction } from "@/components/modules/mfa/stepUp";
import { showSuccess } from "@/lib/errors/errorToast";
import { setInactiveAction } from "@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions";
import { useRefreshPerson } from "@/components/modules/organization/modules/profile/hooks/useUserEmployments";

/**
 * Setting somebody to inactive, from the header's menu and from the Employment card alike. Over an administrator the
 * server asks "confirm it is you" first.
 */
export const useSetInactive = (userId: string, firstName: string) => {
  const t = useTranslations("organization");
  const router = useRouter();
  const refreshPerson = useRefreshPerson();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** True once they are inactive; a refusal stays in `error`, for the window that asked. */
  const setInactive = async (): Promise<boolean> => {
    if (isBusy) return false;
    setIsBusy(true);
    setError(null);
    try {
      const result = await withStepUpAction(() => setInactiveAction({ userId }));
      if (result.status !== ActionStatus.SUCCESS) {
        setError(result.errorMessage ?? null);
        return false;
      }
      showSuccess(t("profile.setInactive.done", { name: firstName }));
      await refreshPerson(userId);
      // The page's server layout holds the person it was rendered with.
      router.refresh();
      return true;
    } finally {
      setIsBusy(false);
    }
  };

  return { setInactive, isBusy, error, clearError: () => setError(null) };
};
