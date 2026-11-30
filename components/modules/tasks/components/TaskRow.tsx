"use client";

import * as React from "react";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import type { Task } from "@/models/lifecycle";
import { useTaskDates } from "../lib/taskDates";
import { WhoLabel, type TaskWho } from "./TaskCard";
import { SOURCE_ICON, TickSlot, useSourceLabel } from "./TaskPieces";

/**
 * A Coming up row (`TaskRow`, profile-tasks § Layout 5): white, radius 12, a hairline, 12 × 14 inside — the tick or a
 * face · the source tile 32 (Mist, radius 10) · the title 14/20 500 over its source 12/16 tertiary ("Onboarding",
 * "Signing", "From a note"; nothing for a hand-made one) · who · the date "Mon, 30 Nov" on the right, at least 96.
 */
export const TaskRow: React.FC<{
  task: Task;
  who: TaskWho;
  onOpen: () => void;
  onTick: () => void;
  busy?: boolean;
  justAdded?: boolean;
  move?: React.ReactNode;
}> = ({ task, who, onOpen, onTick, busy, justAdded, move }) => {
  const dates = useTaskDates();
  const sourceLabel = useSourceLabel();
  const source = sourceLabel(task.source);
  const waiting = task.status === "WAITING";
  return (
    <li
      data-testid="task-row"
      data-task-id={task.id}
      onClick={onOpen}
      className={cn(
        "group flex cursor-pointer items-center gap-3 rounded-tint border border-divider bg-card px-3.5 py-3 shadow-card",
        justAdded && "ring-2 ring-accent-ring",
      )}
    >
      <TickSlot task={task} onTick={onTick} busy={busy} />
      <span className="grid size-8 shrink-0 place-items-center rounded-popover bg-subtle">
        <Icon icon={SOURCE_ICON[task.source ?? "MANUAL"]} size="sm" className="size-3.5 text-secondary" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <button
          type="button"
          title={task.title}
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          className={cn("truncate text-left text-body font-medium outline-none focus-visible:underline", waiting ? "text-tertiary" : "text-primary")}
        >
          {task.title}
        </button>
        {source && <span className="truncate text-hint text-tertiary">{source}</span>}
      </span>
      <WhoLabel task={task} who={who} className="max-w-56 text-label font-normal text-secondary" />
      {move && <span className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 has-[[data-state=open]]:opacity-100">{move}</span>}
      <span className="min-w-24 shrink-0 text-right text-label text-secondary">{task.dueDate ? dates.due(task.dueDate) : ""}</span>
    </li>
  );
};
