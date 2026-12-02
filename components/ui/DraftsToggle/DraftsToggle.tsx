"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { FilterChip } from "@/components/ui/FilterChip";

/**
 * Switches the people directory between the employees and the people nobody has started yet — "Drafts 3", an outlined
 * chip; on, the accent's subtle tint with its ring and text (the People package of 2026-12-01, P11, H16).
 *
 * <p>The twin of `ArchivedToggle`, and deliberately the same shape: a view, not a filter. A draft is
 * not an employee with a flag on — it has no account, no employment and no unit — so it belongs in
 * its own segment rather than mixed into the list and its total.
 *
 * <p><b>Nothing is rendered when the count is zero</b>, and the view falls back when the last draft
 * is invited away while it is open. Same rule, same reason as the archived one: a control that can
 * only show an empty list is absent, not dead.
 *
 * Rule: `technical_documentation/ui/ACTIONS_AND_MENUS.md` § 5.
 */
export const DraftsToggle: React.FC<{
  /** How many drafts exist. Zero renders nothing at all. */
  count: number;
  showingDrafts: boolean;
  onChange: (showDrafts: boolean) => void;
}> = ({ count, showingDrafts, onChange }) => {
  const t = useTranslations("common");
  React.useEffect(() => {
    if (count === 0 && showingDrafts) onChange(false);
  }, [count, showingDrafts, onChange]);

  if (count === 0) return null;

  return (
    <FilterChip selected={showingDrafts} tone="accent" count={count} onClick={() => onChange(!showingDrafts)}>
      {t("toggles.drafts")}
    </FilterChip>
  );
};
