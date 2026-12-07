"use client";

import { useTranslations } from "next-intl";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

/**
 * What a group band says: the fold chevron, the group's name, its count. The band around it is the list's own — the
 * board and the table lay it out on their own geometry.
 */
export function GroupBandLabel({ title, count, collapsed }: { title: string; count: number; collapsed: boolean }) {
  const t = useTranslations("common");
  return (
    <>
      <Icon
        icon={ArrowDown01Icon}
        size="sm"
        className={cn("size-3.5 shrink-0 text-accent-text transition-transform duration-(--duration-menu)", collapsed && "-rotate-90")}
      />
      <span className="min-w-0 truncate text-label font-semibold text-accent-text">{title}</span>
      <span className="text-label font-normal text-tertiary tabular-nums" aria-label={t("people.count", { count })}>
        {count}
      </span>
    </>
  );
}
