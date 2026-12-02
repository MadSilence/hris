"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

/**
 * Hide amounts — one switch for the Salary tab, every Salary window and the Salary page (SA7; the package's word
 * rules: "Hide / Show amounts is one switch shared by the tab, its windows and the page"). **Amounts open hidden**, and
 * the choice lasts for the visit: it lives in memory, so a reload — a new visit — opens hidden again, and nothing is
 * written to the browser's storage. Pressing it in a window hides the amounts behind the window at once (SK13).
 *
 * Hidden amounts are not access (SALARY_DESIGN.md § 6.6): the figures are on the screen's data either way; this keeps
 * them off a screen somebody else is looking at.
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
 * The pill (SK01, SK03; `hide-amounts`): white, 30 high, 13/18 500 secondary, the level-1 shadow; eye-off and
 * "Hide amounts" while shown, eye and "Show amounts" while hidden. `tone="mist"` sits on a white window (SK04's header).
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
