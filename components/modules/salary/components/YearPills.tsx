"use client";

import { cn } from "@/lib/cn";

/**
 * The year pills of All changes and Pay periods (SK13, PP02): a Mist track, the picked year on the accent's muted tint
 * in the accent — as the profile's tab row. `null` is "All" where the window offers it.
 */
export function YearPills({
  years,
  value,
  onChange,
  allLabel,
  label,
}: {
  years: number[];
  value: number | null;
  onChange: (year: number | null) => void;
  /** Offered first when given (All changes); Pay periods has no All. */
  allLabel?: string;
  label: string;
}) {
  const options: (number | null)[] = [...(allLabel ? [null] : []), ...years];
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex shrink-0 items-center gap-1 self-start rounded-pill bg-mist p-1">
      {options.map((year) => {
        const on = year === value;
        return (
          <button
            key={year ?? "all"}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(year)}
            className={cn(
              "inline-flex h-7 items-center rounded-pill px-3 text-body font-medium outline-none tabular-nums focus-visible:shadow-focus",
              on ? "bg-accent-muted text-accent-text" : "text-secondary hover:text-primary",
            )}
          >
            {year ?? allLabel}
          </button>
        );
      })}
    </div>
  );
}
