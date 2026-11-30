"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ScrollFade } from "@/components/ui/ScrollFade";
import { cn } from "@/lib/cn";
import type { Task } from "@/models/lifecycle";
import { COLUMN_KEYS, bucketTasks, columnDays, comingUpCount, type ColumnKey } from "../lib/buckets";
import { useTaskDates } from "../lib/taskDates";
import { TaskCard, type TaskWho } from "./TaskCard";
import { TaskRow } from "./TaskRow";
import { MoveDueMenu } from "./MoveDueMenu";

/** What the board does with a task; the container holds the window, the hold and the move. */
export type TaskBoardHandlers = {
  onOpen: (task: Task) => void;
  onTick: (task: Task) => void;
  onMove: (task: Task, dueDate: string) => void;
  busy: ReadonlySet<string>;
  /** The task just added: its card wears the accent ring for a moment (TM2). */
  justAdded: string | null;
};

/**
 * The four columns and Coming up (profile-tasks § Layout 3–5; the Tasks page the same): Overdue · Today · Tomorrow ·
 * This week, equal, 14 apart, **always 310 high** — three cards and a bit of the fourth — scrolling inside with the
 * fade, "Nothing due" when empty; then Coming up, grouped by period, the page scrolling rather than the list.
 */
export const TaskBoard: React.FC<
  TaskBoardHandlers & {
    tasks: Task[];
    today: string;
    who: TaskWho;
    /** The last line of Coming up: "That’s everything planned for Anna." */
    endLine: string;
    /** Coming up when it is empty: "Nothing coming up for Lena." — only when a filter left it so. */
    emptyComingUp?: string | null;
  }
> = ({ tasks, today, who, endLine, emptyComingUp, ...handlers }) => {
  const t = useTranslations("tasks");
  const dates = useTaskDates();
  const { columns, comingUp } = React.useMemo(() => bucketTasks(tasks, today), [tasks, today]);
  const days = columnDays(today);
  const upCount = comingUpCount(comingUp);

  const header: Record<ColumnKey, { label: React.ReactNode; date: string | null }> = {
    overdue: { label: <span className="text-status-pending-text">{t("columns.overdue")}</span>, date: null },
    today: {
      label: <span className="rounded-tag bg-accent px-1.5 text-on-accent">{t("columns.today")}</span>,
      date: dates.day(days.today),
    },
    tomorrow: { label: t("columns.tomorrow"), date: dates.day(days.tomorrow) },
    thisWeek: { label: t("columns.thisWeek"), date: days.thisWeek ? t("columns.toDay", { day: dates.day(days.thisWeek.to) }) : null },
  };

  const move = (task: Task) =>
    task.canMoveDue ? <MoveDueMenu today={today} current={task.dueDate} onMove={(date) => handlers.onMove(task, date)} /> : undefined;

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-4">
        {COLUMN_KEYS.map((key) => (
          <section key={key} data-testid={`column-${key}`} className="flex h-[310px] min-w-0 flex-col gap-2 rounded-task-column bg-subtle p-2.5">
            <h3 className="flex h-[18px] shrink-0 items-center gap-1.5 px-1 text-label font-semibold text-primary">
              {header[key].label}
              <span className="font-normal text-tertiary">{columns[key].length}</span>
              {header[key].date && <span className="ml-auto text-hint font-normal text-tertiary">{header[key].date}</span>}
            </h3>
            {columns[key].length === 0 ? (
              <p className="grid flex-1 place-items-center text-label font-normal text-tertiary">{t("columns.nothingDue")}</p>
            ) : (
              <ScrollFade className="flex min-h-0 flex-1 flex-col gap-2 rounded-b-task-column p-0.5">
                {columns[key].map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    today={today}
                    who={who}
                    onOpen={() => handlers.onOpen(task)}
                    onTick={() => handlers.onTick(task)}
                    busy={handlers.busy.has(task.id)}
                    justAdded={handlers.justAdded === task.id}
                    move={move(task)}
                  />
                ))}
              </ScrollFade>
            )}
          </section>
        ))}
      </div>

      <section className="flex flex-col gap-3" data-testid="coming-up">
        <h3 className="flex items-center gap-1.5 text-body font-semibold text-primary">
          {t("comingUp.title")}
          <span className="text-label font-normal text-tertiary">{upCount}</span>
        </h3>
        {upCount === 0 ? (
          emptyComingUp ? <p className="text-label font-normal text-tertiary">{emptyComingUp}</p> : null
        ) : (
          <>
            {comingUp.map((group) => (
              <div key={group.key} className="flex flex-col gap-1.5">
                <p className="pt-2 text-hint font-medium text-tertiary">
                  {group.kind === "nextWeek"
                    ? t("comingUp.nextWeek", { range: dates.range(group.start, group.end) })
                    : group.kind === "month"
                      ? dates.month(group.month, today)
                      : t("comingUp.noDate")}
                </p>
                <ul className="flex flex-col gap-1.5">
                  {group.tasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      who={who}
                      onOpen={() => handlers.onOpen(task)}
                      onTick={() => handlers.onTick(task)}
                      busy={handlers.busy.has(task.id)}
                      justAdded={handlers.justAdded === task.id}
                      move={move(task)}
                    />
                  ))}
                </ul>
              </div>
            ))}
            <p className={cn("pt-2 text-label font-normal text-tertiary")}>{endLine}</p>
          </>
        )}
      </section>
    </div>
  );
};

/** The four skeleton columns and the skeleton rows while the tasks load (TG08, TP9). */
export const TaskBoardSkeleton: React.FC = () => (
  <div className="flex flex-col gap-8" aria-busy="true">
    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-4">
      {COLUMN_KEYS.map((key) => (
        <div key={key} className="flex h-[310px] flex-col gap-2 rounded-task-column bg-subtle p-2.5">
          <div className="h-[18px] w-24 rounded-control bg-mist shimmer" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 rounded-popover bg-mist shimmer" />
          ))}
        </div>
      ))}
    </div>
    <div className="flex flex-col gap-1.5">
      <div className="h-5 w-28 rounded-control bg-mist shimmer" />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-16 rounded-tint bg-mist shimmer" />
      ))}
    </div>
  </div>
);
