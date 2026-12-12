"use client";

import * as React from "react";
import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { cn } from "@/lib/cn";

/**
 * The list toolbar's search box. The placeholder is always `Search`, not configurable — a per-screen noun drifts.
 * Escape and the × clear it. Not {@link SearchField}, the canvas search.
 */
export const SearchBox: React.FC<{
  value: string;
  onChange: (value: string) => void;
  className?: string;
  /** Only for a box that is not in a toolbar and has to fit its container. */
  fullWidth?: boolean;
  "aria-label"?: string;
  size?: "sm" | "md";
}> = ({ value, onChange, className, fullWidth = false, "aria-label": ariaLabel, size = "sm" }) => {
  const t = useTranslations("common");
  return (
  <div className={cn("relative", fullWidth ? "w-full" : size === "sm" ? "w-60" : "w-65", className)}>
    <Icon
      icon={Search01Icon}
      size="sm"
      className={cn(
        "pointer-events-none absolute top-1/2 -translate-y-1/2 text-tertiary",
        size === "sm" ? "left-2.5" : "left-3 size-4.5",
      )}
    />
    <Input
      value={value}
      onChange={(e) => onChange(e.currentTarget.value)}
      onKeyDown={(e) => {
        if (e.key === "Escape" && value.length > 0) {
          e.preventDefault();
          onChange("");
        }
      }}
      className={cn(
        size === "sm" ? "h-8 pr-8 pl-8.5 text-label font-normal leading-5" : "h-9 pr-9 pl-9.5",
        fullWidth ? "w-full" : size === "sm" ? "w-60" : "w-65",
      )}
      placeholder={t("actions.search")}
      aria-label={ariaLabel ?? t("actions.search")}
      inputMode="search"
    />
    {value.length > 0 && (
      <button
        type="button"
        aria-label={t("searchField.clear")}
        onClick={() => onChange("")}
        className={cn(
          "absolute top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-control text-tertiary outline-none hover:text-primary focus-visible:shadow-focus",
          size === "sm" ? "right-2.5" : "right-3",
        )}
      >
        <Icon icon={Cancel01Icon} size="sm" />
      </button>
    )}
  </div>
  );
};
