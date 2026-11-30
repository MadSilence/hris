"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { TruncatedText } from "@/components/ui/DataTable";
import { cn } from "@/lib/cn";
import type { Task } from "@/models/lifecycle";
import { isLate } from "../lib/buckets";
import { useTaskDates } from "../lib/taskDates";
import { Face, TickSlot, firstNameOf } from "./TaskPieces";

/**
 * Who a card's and a row's meta names (profile-tasks § Layout 4, tasks-page § Layout 5):
 * - `assignee` — the profile tab: who does it, face 18 + first name;
 * - `subject` — My tasks on the page: whom it is about, face 18 + full name;
 * - `subjectName` — All tasks: whom it is about, the full name without a face (the tick slot already shows the doer);
 * - `none` — the employee's own page: every task is about her.
 */
export type TaskWho = "assignee" | "subject" | "subjectName" | "none";

/** The words after the person: the date when late (amber), "after Welcome meeting" while waiting. */
export const useTaskMeta = () => {
  const t = useTranslations("tasks");
  const dates = useTaskDates();
  return (task: Task, today: string): { late: string | null; after: string | null } => ({
    late: isLate(task, today) && task.dueDate ? dates.due(task.dueDate) : null,
    after:
      task.status === "WAITING" && task.waitingFor.length > 0
        ? t("card.after", { tasks: task.waitingFor.map((w) => w.name ?? "").filter(Boolean).join(", ") })
        : null,
  });
};

/** The person a card or row names, as `who` says. */
export const WhoLabel: React.FC<{ task: Task; who: TaskWho; className?: string }> = ({ task, who, className }) => {
  if (who === "none") return null;
  const person = who === "assignee" ? task.assignee : task.subject;
  const name = who === "assignee" ? firstNameOf(person) : person?.name ?? "";
  return (
    <span className={cn("flex min-w-0 items-center gap-1.5", className)}>
      {who !== "subjectName" && <Face person={person} size={18} />}
      <TruncatedText text={name} />
    </span>
  );
};

/**
 * A task in a column (`TaskCard`, profile-tasks § Layout 4): white, radius 10, level 1, 10 × 12 inside. The left slot is
 * the tick, a face or the hourglass; the title takes two lines then …; the meta is the person · the date when late
 * (amber) · "after …" while waiting. A card just added wears a soft accent ring for a moment (TM2). Hovered, a card
 * whose date the reader may move shows the small calendar button (TM3) — passed in as `move`.
 */
export const TaskCard: React.FC<{
  task: Task;
  today: string;
  who: TaskWho;
  onOpen: () => void;
  onTick: () => void;
  busy?: boolean;
  justAdded?: boolean;
  move?: React.ReactNode;
}> = ({ task, today, who, onOpen, onTick, busy, justAdded, move }) => {
  const meta = useTaskMeta()(task, today);
  const waiting = task.status === "WAITING";
  const parts = [meta.late, meta.after].filter(Boolean) as string[];
  return (
    <div
      data-testid="task-card"
      data-task-id={task.id}
      className={cn(
        "group relative flex shrink-0 cursor-pointer items-start gap-2.5 bg-card px-3 py-2.5 shadow-raised transition-shadow",
        "rounded-popover hover:shadow-popover",
        justAdded && "ring-2 ring-accent-ring",
      )}
      onClick={onOpen}
    >
      <TickSlot task={task} onTick={onTick} busy={busy} />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          title={task.title}
          className={cn("line-clamp-2 text-left text-body outline-none focus-visible:underline", waiting ? "text-tertiary" : "text-primary")}
        >
          {task.title}
        </button>
        {(who !== "none" || parts.length > 0) && (
          <div className="flex min-w-0 items-center gap-1.5 text-hint text-secondary">
            <WhoLabel task={task} who={who} className={meta.after && !meta.late ? "min-w-0 max-w-[60%] shrink-0" : "min-w-0 shrink"} />
            {parts.map((part, i) => (
              <React.Fragment key={part}>
                {(who !== "none" || i > 0) && <span aria-hidden>·</span>}
                {/* The date never cuts; "after …" gives up its room before the name does, or the name shrank to one
                    letter (walk 2026-11-30). */}
                <span
                  title={part === meta.late ? undefined : part}
                  className={cn(
                    "whitespace-nowrap",
                    part === meta.late ? "shrink-0 text-status-pending-text" : "min-w-0 shrink truncate",
                  )}
                >
                  {part}
                </span>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
      {move && <div className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 has-[[data-state=open]]:opacity-100">{move}</div>}
    </div>
  );
};
