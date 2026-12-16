"use client";

import * as React from "react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

/** How a card reads: still to do, done (green tick, grey words), late (amber), or canceled (struck through). */
export type PhaseCardState = "open" | "done" | "late" | "canceled";

/**
 * A task in a phase grid's cell: the round tick, the title, a line under it, and chips. The whole card opens it —
 * there is no separate button inside.
 */
export function PhaseCard({
  title,
  meta,
  chips,
  state = "open",
  onOpen,
  label,
}: {
  title: React.ReactNode;
  /** The date line — "Fri 27 Nov", "Overdue · Mon 7 Dec". */
  meta?: React.ReactNode;
  /** Chips under the date: "On the link page", "Pick who does it". */
  chips?: React.ReactNode;
  state?: PhaseCardState;
  onOpen?: () => void;
  /** The accessible name when the title alone does not say it. */
  label?: string;
}) {
  const done = state === "done";
  const quiet = done || state === "canceled";
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={label}
      className={cn(
        "flex w-full flex-col gap-2 rounded-task-column border p-3 text-left outline-none transition-shadow",
        "hover:shadow-raised focus-visible:shadow-focus",
        state === "late" ? "border-phase-card-late-border bg-phase-card-late-bg" : "border-divider bg-card",
      )}
    >
      <span className="flex items-start gap-2">
        <span
          aria-hidden
          className={cn(
            "grid size-5 shrink-0 place-items-center rounded-pill border",
            done ? "border-process-onboarding bg-process-onboarding text-on-accent" : "border-strong",
          )}
        >
          {done && <Icon icon={Tick02Icon} size="sm" className="size-3" />}
        </span>
        <span
          className={cn(
            "min-w-0 text-body",
            quiet ? "font-normal text-tertiary" : "font-medium text-primary",
            state === "canceled" && "line-through",
          )}
        >
          {title}
        </span>
      </span>
      {meta && (
        <span className={cn("text-label", state === "late" ? "font-semibold text-status-pending-text" : "text-tertiary")}>
          {meta}
        </span>
      )}
      {chips && <span className="flex flex-wrap gap-1.5">{chips}</span>}
    </button>
  );
}

/** A small chip on a card: the link page in its blue, a person to pick in amber. */
export function PhaseCardChip({
  icon,
  tone,
  children,
}: {
  icon: React.ComponentProps<typeof Icon>["icon"];
  tone: "link" | "attention";
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-5.5 items-center gap-1 rounded-pill px-2 text-hint font-medium",
        tone === "link" ? "bg-link-page-bg text-link-page-text" : "bg-status-pending-bg text-status-pending-text",
      )}
    >
      <Icon icon={icon} size="sm" className="size-3" />
      {children}
    </span>
  );
}
