"use client";

import { ViewIcon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useImpersonationContext } from "@/components/providers/ImpersonationProvider";
import { useStopImpersonation } from "@/components/modules/auth/impersonation/hooks/useStopImpersonation";
import { givenName } from "@/models/user/personName";

export function ImpersonationBanner() {
  const t = useTranslations("auth");
  const { user } = useCurrentUser();
  const { isImpersonating } = useImpersonationContext();
  const stopImpersonation = useStopImpersonation();

  if (!isImpersonating) return null;

  // The name they go by; the email only when the profile has no name.
  const displayName = givenName(user ?? {}) || user?.email || t("impersonation.thisUser");

  return (
    <div className="flex items-center justify-between gap-4 bg-accent-subtle px-6 py-3 text-body font-medium text-accent-text">
      <div className="flex min-w-0 items-center gap-2">
        <Icon icon={ViewIcon} size="sm" className="shrink-0" />
        <span className="truncate">
          {t("impersonation.viewingAs", { name: displayName })}
          <span className="ml-3 font-normal text-secondary">{t("impersonation.aiOff", { name: displayName })}</span>
        </span>
      </div>

      <Button type="button"
        variant="secondary"
        size="sm"
        disabled={stopImpersonation.isPending}
        onClick={() => stopImpersonation.mutate()}
      >
        {stopImpersonation.isPending ? t("impersonation.returning") : t("impersonation.stop")}
      </Button>
    </div>
  );
}
