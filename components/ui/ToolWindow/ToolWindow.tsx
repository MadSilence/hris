"use client";

import * as React from "react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

const WIDTHS = { 320: "w-[320px]", 340: "w-[340px]", 400: "w-[400px]" } as const;

/**
 * A window beside an editor's work. On the left it is joined to the block of tools that opened it, with no corner where
 * they meet; on the right it is a panel of its own. The editor places it; it fills the height it is given.
 */
export const ToolWindow: React.FC<{
  title: React.ReactNode;
  /** A grey line over the title, on the right only. */
  eyebrow?: React.ReactNode;
  /** Icons before ×. */
  actions?: React.ReactNode;
  width: keyof typeof WIDTHS;
  placement?: "left" | "right";
  closeLabel: string;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  "aria-label"?: string;
}> = ({ title, eyebrow, actions, width, placement = "left", closeLabel, onClose, children, className, "aria-label": ariaLabel }) => {
  const left = placement === "left";
  return (
    <section
      aria-label={ariaLabel}
      className={cn(
        "flex min-h-0 flex-col overflow-hidden bg-card",
        left ? "h-full rounded-card rounded-tl-none border border-divider shadow-dialog" : "max-h-full rounded-card shadow-popover",
        WIDTHS[width],
        className,
      )}
    >
      <header className={cn("flex gap-2", left ? "h-[53px] shrink-0 items-center border-b border-divider pr-2 pl-4" : "items-start px-4 pt-3 pb-2")}>
        {left ? (
          <h2 className="min-w-0 flex-1 truncate text-card-title text-primary">{title}</h2>
        ) : (
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1.5">
            {eyebrow && <p className="text-hint text-tertiary">{eyebrow}</p>}
            <h2 className="truncate text-card-title text-primary">{title}</h2>
          </div>
        )}
        {actions}
        <Button type="button" variant="ghost" size="icon-sm" onClick={onClose} aria-label={closeLabel}>
          <Icon icon={Cancel01Icon} size={left ? undefined : "sm"} />
        </Button>
      </header>
      {children}
    </section>
  );
};

/** The part of the window that scrolls, between the header and whatever is pinned under it. */
export const ToolWindowBody: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "px-5 py-4" }) => (
  <div className={cn("min-h-0 flex-1 overflow-y-auto", className)}>{children}</div>
);
