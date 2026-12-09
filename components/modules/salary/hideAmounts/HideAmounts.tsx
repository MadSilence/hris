"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

/**
 * Hide amounts — one switch shared by the Salary tab, its windows and the Salary page. **Amounts open hidden**; the
 * choice lives in memory for the visit, so a reload opens hidden again and nothing is written to the browser's storage.
 *
 * Not access: the figures are in the screen's data either way; this keeps them off a screen somebody else can see.
 */
let hidden = true;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const setAmountsHidden = (next: boolean) => {
  if (hidden === next) return;
  hidden = next;
  listeners.forEach((l) => l());
};

/** For tests: a fresh visit. */
export const resetAmountsHidden = () => setAmountsHidden(true);

/** Whether amounts are hidden right now; the same answer in the tab, its windows and the page. */
export const useAmountsHidden = (): boolean =>
  useSyncExternalStore(subscribe, () => hidden, () => true);

/**
 * The pill: eye-off and "Hide amounts" while shown, eye and "Show amounts" while hidden. `tone="mist"` sits on a white
 * window.
 */
export function HideAmountsToggle({ tone = "white", className }: { tone?: "white" | "mist"; className?: string }) {
  const t = useTranslations("salary");
  const isHidden = useAmountsHidden();
  return (
    <button
      type="button"
      aria-pressed={isHidden}
      onClick={() => setAmountsHidden(!isHidden)}
      className={cn(
        "inline-flex h-7.5 shrink-0 items-center gap-1.5 rounded-pill pr-3 pl-2.5 text-label font-medium text-secondary outline-none",
        "transition-colors duration-(--duration-hover) hover:text-primary focus-visible:shadow-focus",
        tone === "white" ? "bg-card shadow-card" : "bg-subtle hover:bg-mist",
        className,
      )}
    >
      <Icon icon={isHidden ? ViewIcon : ViewOffSlashIcon} size="sm" />
      {isHidden ? t("amounts.show") : t("amounts.hide")}
    </button>
  );
}
