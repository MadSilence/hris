"use client";

import { ViewIcon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useImpersonationContext } from "@/components/providers/ImpersonationProvider";
import { useStopImpersonation } from "@/components/modules/auth/impersonation/hooks/useStopImpersonation";

export function ImpersonationBanner() {
  const t = useTranslations("auth");
  const { user } = useCurrentUser();
  const { isImpersonating } = useImpersonationContext();
  const stopImpersonation = useStopImpersonation();

  if (!isImpersonating) return null;

  // The first name (QA40: "You’re viewing noddo as Adaeze"); the email only when the profile has no name.
  const displayName = user?.firstName?.trim() || user?.email || t("impersonation.thisUser");

  return (
    // QA40: the band in the light company colour — accent-subtle, accent words, no border — with the eye.
    <div className="flex items-center justify-between gap-4 bg-accent-subtle px-6 py-3 text-body font-medium text-accent-text">
      <div className="flex min-w-0 items-center gap-2">
        <Icon icon={ViewIcon} size="sm" className="shrink-0" />
        <span className="truncate">{t("impersonation.viewingAs", { name: displayName })}</span>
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
