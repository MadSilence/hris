"use client";

import type { FC, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

/** Beside a quick "Approve anyway": the request breaks a rule of its policy, and which one where there is room. */
export const AgainstPolicyLine: FC<{ detail?: ReactNode; className?: string }> = ({ detail, className }) => {
  const t = useTranslations("leave");
  return (
    <p className={cn("flex items-start gap-1.5 text-label font-normal text-status-declined-text", className)}>
      <Icon icon={Alert02Icon} size="sm" className="mt-px flex-none" />
      <span className="min-w-0">
        <span className="font-semibold">{t("againstPolicy.title")}</span>
        {detail ? <>{" · "}{detail}</> : null}
      </span>
    </p>
  );
};
