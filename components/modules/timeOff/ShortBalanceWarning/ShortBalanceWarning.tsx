"use client";

import { FC } from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

/**
 * The mark beside a quick Approve when approving takes the requester's balance below zero (WALK_QUESTIONS § 66, the
 * owner's answer of 2026-12-05): the button stays and reads "Approve anyway", as in the request's own window, and this
 * line says why. The rows with the numbers stay in the window; the backend decides (`shortBalance`).
 */
export const ShortBalanceWarning: FC<{ className?: string }> = ({ className }) => {
  const t = useTranslations("leave");
  return (
    <p className={cn("flex items-center gap-1.5 text-label font-medium text-status-pending-text", className)}>
      <Icon icon={Alert02Icon} size="sm" className="flex-none" />
      {t("shortBalance")}
    </p>
  );
};
