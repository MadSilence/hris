"use client";

import { useTranslations } from "next-intl";
import { ArrowDown02Icon, ArrowUp02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

/** The direction of a change beside its percentage, which is written without a sign. */
export function TrendArrow({ up, className }: { up: boolean; className?: string }) {
  const t = useTranslations("salary");
  return (
    <Icon
      icon={up ? ArrowUp02Icon : ArrowDown02Icon}
      size="sm"
      label={t(up ? "trend.up" : "trend.down")}
      className={cn("size-3.5", className)}
    />
  );
}
