"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { withStepUpAction } from "@/components/modules/mfa/stepUp";
import { showSuccess } from "@/lib/errors/errorToast";
import { setInactiveAction } from "@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions";
import { usePersonAction } from "@/components/modules/organization/modules/profile/hooks/usePersonAction";
import { useRefreshPerson } from "@/components/modules/organization/modules/profile/hooks/useUserEmployments";

/**
 * Setting somebody to inactive, from the header's menu and from the Employment card alike. Over an administrator the
 * server asks "confirm it is you" first.
 */
export const useSetInactive = (userId: string, firstName: string) => {
  const t = useTranslations("organization");
  const router = useRouter();
  const refreshPerson = useRefreshPerson();
  const { run, isBusy, error, clearError } = usePersonAction();

  /** True once they are inactive; a refusal stays in `error`, for the window that asked. */
  const setInactive = (): Promise<boolean> =>
    run(() => withStepUpAction(() => setInactiveAction({ userId })), async () => {
      showSuccess(t("profile.setInactive.done", { name: firstName }));
      await refreshPerson(userId);
      // The page's server layout holds the person it was rendered with.
      router.refresh();
    });

  return { setInactive, isBusy, error, clearError };
};
