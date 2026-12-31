import type { Task } from "@/models/lifecycle";
import { type WeekDayIndex, addDays } from "@/lib/date";

/**
 * Where a task sits: four columns (Overdue, Today, Tomorrow, This week to Sunday), then Coming up grouped by next
 * week and then by month. Counted from the **company's** today the server sends, never the browser's. Dates are ISO
 * `yyyy-MM-dd`, compared as strings and moved by whole days in UTC.
 */

export type ColumnKey = "overdue" | "today" | "tomorrow" | "thisWeek";
export const COLUMN_KEYS: ColumnKey[] = ["overdue", "today", "tomorrow", "thisWeek"];

export type ComingUpGroup =
  | { kind: "nextWeek"; key: string; start: string; end: string; tasks: Task[] }
  | { kind: "month"; key: string; month: string; tasks: Task[] }
  | { kind: "noDate"; key: string; tasks: Task[] };

export type TaskBuckets = {
  columns: Record<ColumnKey, Task[]>;
  comingUp: ComingUpGroup[];
};

/** The day as a moment to format or count from, in UTC. */
export const utc = (iso: string): Date => new Date(`${iso.slice(0, 10)}T00:00:00Z`);

/** The last day of `iso`'s week in a company whose week starts on `weekStartsOn` (0 = Sunday) — the day itself when it is. */
export const weekEndOf = (iso: string, weekStartsOn: WeekDayIndex = 1): string => {
  const last = (weekStartsOn + 6) % 7;
  return addDays(iso, (last - utc(iso).getUTCDay() + 7) % 7);
};

/** The next Monday after `iso` — "Next Monday" in the Move to menu; a week on when `iso` is a Monday. */
export const nextMondayOf = (iso: string): string => addDays(weekEndOf(iso, 1), 1);

/** The days the columns cover, from `today`. `thisWeek` is null when the week ends before the day after tomorrow. */
export const columnDays = (today: string, weekStartsOn: WeekDayIndex = 1) => {
  const tomorrow = addDays(today, 1);
  const weekEnd = weekEndOf(today, weekStartsOn);
  const weekFrom = addDays(today, 2);
  return {
    today,
    tomorrow,
    thisWeek: weekFrom <= weekEnd ? { from: weekFrom, to: weekEnd } : null,
    /** The last day a column holds; Coming up starts the day after. */
    lastColumnDay: weekEnd > tomorrow ? weekEnd : tomorrow,
  };
};

/** The column a due date falls in, or null for Coming up (later, or no date at all). */
export const columnOf = (dueDate: string | null | undefined, today: string, weekStartsOn: WeekDayIndex = 1): ColumnKey | null => {
  if (!dueDate) return null;
  const due = dueDate.slice(0, 10);
  const days = columnDays(today, weekStartsOn);
  if (due < today) return "overdue";
  if (due === today) return "today";
  if (due === days.tomorrow) return "tomorrow";
  if (days.thisWeek && due <= days.thisWeek.to) return "thisWeek";
  return null;
};

/** Late: still open with its date passed — a waiting task is not late yet, it has not been anybody's to do. */
export const isLate = (task: Pick<Task, "status" | "dueDate">, today: string): boolean =>
  task.status === "OPEN" && Boolean(task.dueDate) && (task.dueDate as string).slice(0, 10) < today;

/** Tasks into the four columns and the Coming up groups, keeping the server's order (by date) inside each. */
export const bucketTasks = (tasks: Task[], today: string, weekStartsOn: WeekDayIndex = 1): TaskBuckets => {
  const columns: Record<ColumnKey, Task[]> = { overdue: [], today: [], tomorrow: [], thisWeek: [] };
  const { lastColumnDay } = columnDays(today, weekStartsOn);
  const nextWeekStart = addDays(weekEndOf(today, weekStartsOn), 1);
  const nextWeekEnd = addDays(nextWeekStart, 6);

  const nextWeek: Task[] = [];
  const months = new Map<string, Task[]>();
  const noDate: Task[] = [];

  for (const task of tasks) {
    const column = columnOf(task.dueDate, today, weekStartsOn);
    if (column) {
      columns[column].push(task);
      continue;
    }
    if (!task.dueDate) {
      noDate.push(task);
      continue;
    }
    const due = task.dueDate.slice(0, 10);
    if (due > lastColumnDay && due <= nextWeekEnd) {
      nextWeek.push(task);
      continue;
    }
    const month = due.slice(0, 7);
    months.set(month, [...(months.get(month) ?? []), task]);
  }

  const comingUp: ComingUpGroup[] = [];
  if (nextWeek.length > 0) comingUp.push({ kind: "nextWeek", key: "next-week", start: nextWeekStart, end: nextWeekEnd, tasks: nextWeek });
  for (const month of [...months.keys()].sort()) {
    comingUp.push({ kind: "month", key: month, month, tasks: months.get(month) ?? [] });
  }
  if (noDate.length > 0) comingUp.push({ kind: "noDate", key: "no-date", tasks: noDate });
  return { columns, comingUp };
};

export const comingUpCount = (groups: ComingUpGroup[]): number => groups.reduce((n, g) => n + g.tasks.length, 0);
