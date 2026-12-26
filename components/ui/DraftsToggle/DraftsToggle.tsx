"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { FilterChip } from "@/components/ui/FilterChip";

/**
 * Switches the directory between employees and drafts — a view, not a filter (a draft has no account or unit).
 * Renders nothing at zero, and falls back when the last draft is invited away.
 */
export const DraftsToggle: React.FC<{
  /** How many drafts exist. Zero renders nothing at all; undefined is not known yet, and leaves the segment alone. */
  count: number | undefined;
  showingDrafts: boolean;
  onChange: (showDrafts: boolean) => void;
}> = ({ count, showingDrafts, onChange }) => {
  const t = useTranslations("common");
  React.useEffect(() => {
    if (count === 0 && showingDrafts) onChange(false);
  }, [count, showingDrafts, onChange]);

  if (!count) return null;

  return (
    <FilterChip selected={showingDrafts} tone="accent" count={count} onClick={() => onChange(!showingDrafts)}>
      {t("toggles.drafts")}
    </FilterChip>
  );
};
