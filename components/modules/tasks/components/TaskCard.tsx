"use client";

import { PersonName } from "@/components/ui/PersonName";
import * as React from "react";
import { useTranslations } from "next-intl";
import { TruncatedText } from "@/components/ui/DataTable";
import { cn } from "@/lib/cn";
import type { Task } from "@/models/lifecycle";
import { isLate } from "../lib/buckets";
import { useTaskDates } from "../lib/taskDates";
import { Face, TickSlot, firstNameOf } from "./TaskPieces";

/** Who a card's meta names; `subjectName` has no face because the tick slot already shows the doer. */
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
      <PersonName id={person?.id} className="min-w-0">
        <TruncatedText text={name} />
      </PersonName>
    </span>
  );
};

/** A task in a column. `move` is the hover button shown when the reader may move the date. */
export const TaskCard: React.FC<{
  task: Task;
  today: string;
  who: TaskWho;
  onOpen: () => void;
  onTick: () => void;
  busy?: boolean;
  /** Ticked a moment ago and on its way out of the list. */
  done?: boolean;
  move?: React.ReactNode;
}> = ({ task, today, who, onOpen, onTick, busy, done, move }) => {
  const meta = useTaskMeta()(task, today);
  const waiting = task.status === "WAITING";
  const parts = [meta.late, meta.after].filter(Boolean) as string[];
  return (
    <div
      data-testid="task-card"
      data-task-id={task.id}
      data-row={task.id}
      className={cn(
        "group relative flex shrink-0 cursor-pointer items-start gap-2.5 bg-card px-3 py-2.5 shadow-raised transition-shadow",
        "rounded-popover hover:shadow-popover",
      )}
      onClick={onOpen}
    >
      <TickSlot task={task} onTick={onTick} busy={busy} done={done} />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          title={task.title}
          className={cn("line-clamp-2 text-left text-body outline-none focus-visible:underline", waiting || done ? "text-tertiary" : "text-primary")}
        >
          {done ? <span className="struck" data-now="true">{task.title}</span> : task.title}
        </button>
        {(who !== "none" || parts.length > 0) && (
          <div className="flex min-w-0 items-center gap-1.5 text-hint text-secondary">
            <WhoLabel task={task} who={who} className={meta.after && !meta.late ? "min-w-0 max-w-[60%] shrink-0" : "min-w-0 shrink"} />
            {parts.map((part, i) => (
              <React.Fragment key={part}>
                {(who !== "none" || i > 0) && <span aria-hidden>·</span>}
                {/* The date never cuts; "after …" gives up its room before the name does. */}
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
