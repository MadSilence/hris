"use client";

import * as React from "react";
import { DragDropVerticalIcon, HourglassIcon, Link01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import { PhaseCardChip } from "@/components/modules/lifecycle/shared/phaseGrid";
import type { TaskKind } from "@/models/lifecycle";
import { TASK_KIND_ICON } from "./TaskKindIcon";

/**
 * A template task in its cell: the type icon, the title, the due pill, then what it waits for. A draft is dashed and
 * says what it lacks. The whole card opens the task window — click, Enter or Space; dragging it is the quick way to
 * move it, and the window's fields are the other.
 */
export function TemplateTaskCard({
  kind,
  title,
  due,
  label,
  linkPage,
  waits,
  waitsLate,
  draft,
  readOnly,
  dragging,
  onOpen,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
}: {
  kind: TaskKind;
  title: string;
  due: string;
  /** The accessible name: title, day and person. */
  label: string;
  /** "On the link page", when the joiner does it there. */
  linkPage?: string | null;
  /** "Waits for …". */
  waits?: string | null;
  /** The task it waits for falls later — said in the attention colour, never refused. */
  waitsLate?: boolean;
  /** An unfinished task: the pill's word and what is missing. */
  draft?: { pill: string; missing: string } | null;
  readOnly?: boolean;
  dragging?: boolean;
  onOpen: () => void;
  onDragStart?: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragEnd?: () => void;
  onDragOver?: (e: React.DragEvent<HTMLDivElement>) => void;
  onDrop?: (e: React.DragEvent<HTMLDivElement>) => void;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      draggable={!readOnly}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
      onDrop={onDrop}
      data-test="template-task-card"
      className={cn(
        "group/card relative flex w-full cursor-pointer flex-col items-start gap-1.5 rounded-tint border bg-card px-2.5 py-2 text-left outline-none",
        "shadow-card transition-shadow hover:shadow-raised focus-visible:shadow-focus",
        !readOnly && "hover:pl-7",
        draft ? "border-dashed border-strong" : "border-divider",
        dragging && "opacity-40",
      )}
    >
      {!readOnly && (
        <span aria-hidden className="absolute left-1.5 top-2.5 hidden text-tertiary group-hover/card:block">
          <Icon icon={DragDropVerticalIcon} size="sm" />
        </span>
      )}
      <span className="flex items-start gap-2">
        <Icon icon={TASK_KIND_ICON[kind]} size="sm" className="mt-0.5 shrink-0 text-secondary" />
        <span className="min-w-0 text-body font-medium text-primary [overflow-wrap:anywhere]">{title}</span>
      </span>
      <span className="flex flex-wrap items-center gap-1.5">
        {draft && (
          <span className="inline-flex items-center rounded-pill border border-dashed border-strong px-2 py-0.5 text-hint text-secondary">
            {draft.pill}
          </span>
        )}
        <span className="inline-flex items-center rounded-pill bg-mist px-2 py-0.5 text-hint text-secondary">{due}</span>
      </span>
      {linkPage && <PhaseCardChip icon={Link01Icon} tone="link">{linkPage}</PhaseCardChip>}
      {draft && <span className="text-hint text-tertiary">{draft.missing}</span>}
      {waits && (
        <span className={cn("flex items-start gap-1.5 text-hint", waitsLate ? "text-status-pending-text" : "text-tertiary")}>
          <Icon icon={HourglassIcon} size="sm" className="mt-px size-3.5 shrink-0" />
          {waits}
        </span>
      )}
    </div>
  );
}
