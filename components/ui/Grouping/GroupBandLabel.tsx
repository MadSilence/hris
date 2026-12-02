"use client";

import { useTranslations } from "next-intl";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

/**
 * What a group band says (the calendar's N06c, People's H05–H06): the chevron that folds it, the group's name 13/18 600
 * in accent, its count 13/18 400 tertiary. The band around it — 32 high, a 2 px divider above and below, two bands in a
 * row sharing one line — is the list's own: the board and the table lay it out on their own geometry.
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
