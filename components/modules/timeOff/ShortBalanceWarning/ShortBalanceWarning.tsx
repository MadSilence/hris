"use client";

import { FC } from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

/**
 * The line beside a quick "Approve anyway" when approving takes the requester's balance below zero; the backend
 * decides (`shortBalance`).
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
