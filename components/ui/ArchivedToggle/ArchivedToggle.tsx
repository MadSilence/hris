"use client";

import * as React from "react";
import { Archive02Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { useDisplayLocale } from "@/lib/date";

/**
 * Switches the list between **only archived** and **everything else** — not "also include archived". Off it is a quiet
 * chip with the count; on, a filled one whose × leads back.
 *
 * <p><b>Renders nothing when the archived count is zero</b>: a toggle to an empty list cannot work, and such controls
 * are absent rather than dead. That is why the prop is a count, not a boolean — it forces the list endpoint to answer it.
 * A list that is itself empty still shows it, or what was archived there could not be reached.
 */
export const ArchivedToggle: React.FC<{
  /** How many archived records exist. Zero renders nothing at all; undefined is a list that has not come yet. */
  count: number | undefined;
  /** The count could not be read: the toggle is shown without a number, or the archive could not be reached. */
  countFailed?: boolean;
  showingArchived: boolean;
  onChange: (showArchived: boolean) => void;
  /** A list whose closed records are not archived but done names them itself: "Finished". */
  label?: string;
  icon?: IconSvgElement;
}> = ({ count, countFailed = false, showingArchived, onChange, label, icon = Archive02Icon }) => {
  const t = useTranslations("common");
  const locale = useDisplayLocale();
  // Unarchiving the last archived record while the archived view is on would leave an empty list with the way back
  // gone, so the view falls back to everything else.
  React.useEffect(() => {
    if (count === 0 && showingArchived) onChange(false);
  }, [count, showingArchived, onChange]);

  const unknown = count === undefined && countFailed;
  if (!count && !unknown) return null;
  const number = count === undefined ? null : new Intl.NumberFormat(locale).format(count);

  if (showingArchived) {
    return (
      <button
        type="button"
        aria-pressed
        data-test="archived-toggle"
        onClick={() => onChange(false)}
        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-pill bg-accent-muted px-3 text-label text-accent-text focus-visible:shadow-focus focus-visible:outline-none"
      >
        <Icon icon={icon} size="sm" />
        {label ?? t("toggles.archived")}
        <span className="font-normal tabular-nums">{number}</span>
        <Icon icon={Cancel01Icon} size="sm" className="size-3.5" />
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={false}
      data-test="archived-toggle"
      onClick={() => onChange(true)}
      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-pill px-2 text-label text-secondary hover:text-primary focus-visible:shadow-focus focus-visible:outline-none"
    >
      <Icon icon={icon} size="sm" />
      {label ?? t("toggles.archived")}
      <span className="font-normal text-tertiary tabular-nums">{number}</span>
    </button>
  );
};
