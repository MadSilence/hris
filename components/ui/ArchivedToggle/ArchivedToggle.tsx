"use client";

import * as React from "react";
import { Archive02Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/desact/icon";
import { FilterChip } from "@/components/ui/FilterChip";
import { useDisplayLocale } from "@/lib/date";

/**
 * Switches the list between **only archived** and **everything else** — not "also include archived".
 *
 * <p><b>Renders nothing when the archived count is zero</b>: a toggle to an empty list cannot work, and such controls
 * are absent rather than dead. That is why the prop is a count, not a boolean — it forces the list endpoint to answer it.
 */
export const ArchivedToggle: React.FC<{
  /** How many archived records exist. Zero renders nothing at all. */
  count: number;
  showingArchived: boolean;
  onChange: (showArchived: boolean) => void;
}> = ({ count, showingArchived, onChange }) => {
  const t = useTranslations("common");
  const locale = useDisplayLocale();
  // Unarchiving the last archived record while the archived view is on would leave an empty list with the way back
  // gone, so the view falls back to everything else.
  React.useEffect(() => {
    if (count === 0 && showingArchived) onChange(false);
  }, [count, showingArchived, onChange]);

  if (count === 0) return null;

  return (
    <FilterChip noCheck selected={showingArchived} onClick={() => onChange(!showingArchived)}>
      <Icon icon={Archive02Icon} size="sm" />
      {t("toggles.archived")}
      <span className={showingArchived ? "font-normal text-on-inverse/70" : "font-normal text-tertiary"}>
        {new Intl.NumberFormat(locale).format(count)}
      </span>
    </FilterChip>
  );
};
