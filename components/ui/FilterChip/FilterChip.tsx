"use client";

import * as React from "react";
import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

/*
 * A filter chip above a table or a list. A toggle, so it says whether it is pressed; selected, it shows a check.
 * `withArrow` for a chip that opens a picker. A chip with a **count** ("Waiting 3") has no check; `noCheck` drops the
 * check from a chip without a count.
 */
type FilterChipProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "aria-pressed"> & {
  selected?: boolean;
  withArrow?: boolean;
  /** A number after the word, already formatted. A chip with a count has no check. */
  count?: React.ReactNode;
  noCheck?: boolean;
  /** `accent`: picked in the accent's subtle tint. `ink`, the default, turns Ink. */
  tone?: "ink" | "accent";
};

export const FilterChip = React.forwardRef<HTMLButtonElement, FilterChipProps>(
  ({ selected = false, withArrow = false, count, noCheck = false, tone = "ink", className, children, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      aria-pressed={withArrow ? undefined : selected}
      data-selected={selected || undefined}
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-pill border px-3 text-label whitespace-nowrap",
        "transition-colors duration-(--duration-hover)",
        selected
          ? tone === "accent"
            ? "border-accent-ring bg-accent-subtle text-accent-text"
            : "border-inverse bg-inverse text-on-inverse hover:bg-inverse/90"
          : cn("border-field bg-card hover:border-strong hover:bg-subtle", tone === "accent" ? "text-secondary" : "text-primary"),
        "disabled:pointer-events-none disabled:border-field disabled:bg-subtle disabled:text-disabled",
        className,
      )}
      {...props}
    >
      {selected && tone === "ink" && !withArrow && count === undefined && !noCheck && <Icon icon={Tick02Icon} size="sm" className="size-3.5" />}
      {children}
      {count !== undefined && (
        <span data-slot="filter-chip-count" className={cn("font-normal", selected && tone === "ink" ? "text-field" : "text-tertiary")}>
          {count}
        </span>
      )}
      {withArrow && <Icon icon={ArrowDown01Icon} size="sm" className="size-3.5" />}
    </button>
  ),
);
FilterChip.displayName = "FilterChip";
