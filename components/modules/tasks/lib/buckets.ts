import type { Task } from "@/models/lifecycle";

/**
 * Where a task sits on the Tasks tab and page (screens/profile-tasks, tasks-page § Layout): four columns — Overdue,
 * Today, Tomorrow, This week (to Sunday) — and, after them, Coming up grouped by period: next week (Monday to Sunday),
 * then one group per month. Everything is counted from the **company's** today the server sends (`today`), never the
 * browser's. Dates are ISO `yyyy-MM-dd` strings, compared as strings and moved by whole days in UTC.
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

const utc = (iso: string): Date => new Date(`${iso.slice(0, 10)}T00:00:00Z`);

/** The day `days` after `iso` (before, when negative). */
export const addDays = (iso: string, days: number): string => {
  const d = utc(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

/** Whole days from `from` to `to`. */
export const daysBetween = (from: string, to: string): number =>
  Math.round((utc(to).getTime() - utc(from).getTime()) / 86_400_000);

/** The Sunday that ends `iso`'s week — the day itself on a Sunday. "This week" ends Sunday, whatever the company's first day. */
export const sundayOf = (iso: string): string => {
  const day = utc(iso).getUTCDay(); // 0 = Sunday
  return addDays(iso, day === 0 ? 0 : 7 - day);
};

/** The next Monday after `iso` — "Next Monday" in the Move to menu; a week on when `iso` is a Monday. */
export const nextMondayOf = (iso: string): string => addDays(sundayOf(iso), 1);

/** The days the columns cover, from `today`. `thisWeek` is null when the week ends before the day after tomorrow. */
export const columnDays = (today: string) => {
  const tomorrow = addDays(today, 1);
  const sunday = sundayOf(today);
  const weekFrom = addDays(today, 2);
  return {
    today,
    tomorrow,
    thisWeek: weekFrom <= sunday ? { from: weekFrom, to: sunday } : null,
    /** The last day a column holds; Coming up starts the day after. */
    lastColumnDay: sunday > tomorrow ? sunday : tomorrow,
  };
};

/** The column a due date falls in, or null for Coming up (later, or no date at all). */
export const columnOf = (dueDate: string | null | undefined, today: string): ColumnKey | null => {
  if (!dueDate) return null;
  const due = dueDate.slice(0, 10);
  const days = columnDays(today);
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
export const bucketTasks = (tasks: Task[], today: string): TaskBuckets => {
  const columns: Record<ColumnKey, Task[]> = { overdue: [], today: [], tomorrow: [], thisWeek: [] };
  const { lastColumnDay } = columnDays(today);
  const nextWeekStart = addDays(sundayOf(today), 1);
  const nextWeekEnd = addDays(nextWeekStart, 6);

  const nextWeek: Task[] = [];
  const months = new Map<string, Task[]>();
  const noDate: Task[] = [];

  for (const task of tasks) {
    const column = columnOf(task.dueDate, today);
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

/** How many tasks Coming up holds. */
export const comingUpCount = (groups: ComingUpGroup[]): number => groups.reduce((n, g) => n + g.tasks.length, 0);

/**
 * Done tasks grouped by the month they were done in, the latest first as the server sends them: "This month" for
 * `today`'s month, then each month by name — another year carries its year (the Completed list, TG10).
 */
export const groupByMonth = (tasks: Task[]): { month: string; tasks: Task[] }[] => {
  const groups: { month: string; tasks: Task[] }[] = [];
  for (const task of tasks) {
    const month = (task.completedAt ?? "").slice(0, 7);
    const last = groups[groups.length - 1];
    if (last && last.month === month) last.tasks.push(task);
    else groups.push({ month, tasks: [task] });
  }
  return groups;
};
