import type { Process, Ref, Task } from "@/models/lifecycle";
import { phaseOfDate, type Phase } from "@/components/modules/lifecycle/shared/phaseGrid";
import { compareNames } from "@/lib/compareNames";

/** Who a row of the board is: the person, the process's manager, its mentor, or somebody named. */
export type BoardRole = "TARGET" | "ONBOARDING_MANAGER" | "MENTOR" | "OTHER";

export type BoardRow = {
  key: string;
  role: BoardRole;
  person: Ref | null;
  /** Somebody who has left; `leftOn` is their last working day when they have one. */
  left: boolean;
  leftOn: string | null;
  /** Somebody who still works here and cannot sign in. */
  blocked: boolean;
  cells: Partial<Record<Phase, Task[]>>;
};

const ROLE_ORDER: BoardRole[] = ["TARGET", "ONBOARDING_MANAGER", "MENTOR", "OTHER"];

/**
 * With no mentor the mentor's tasks went to the onboarding manager, so they sit in that row; the task keeps its MENTOR
 * kind, and a mentor added later takes them over.
 */
const roleOf = (task: Task, hasMentor: boolean): BoardRole =>
  task.assigneeKind === "MENTOR"
    ? hasMentor
      ? "MENTOR"
      : "ONBOARDING_MANAGER"
    : task.assigneeKind === "TARGET" || task.assigneeKind === "ONBOARDING_MANAGER"
      ? task.assigneeKind
      : "OTHER";

/**
 * The board's rows: one per role the template speaks of (the person, the manager, the mentor), then one per named
 * person, each task in the phase its date falls in. Every task is placed — nothing folds.
 */
export const boardRows = (process: Pick<Process, "type" | "anchorDate" | "tasks" | "mentor">): BoardRow[] => {
  const rows = new Map<string, BoardRow>();
  for (const task of process.tasks) {
    const role = roleOf(task, Boolean(process.mentor));
    const key = role === "OTHER" ? `person:${task.assignee?.id ?? "nobody"}` : role;
    const row = rows.get(key) ?? { key, role, person: task.assignee, left: Boolean(task.assignee?.left), leftOn: task.assignee?.leftOn ?? null, blocked: Boolean(task.assignee?.blocked), cells: {} };
    if (!row.person && task.assignee) row.person = task.assignee;
    const phase = phaseOfDate(process.type, process.anchorDate, task.dueDate, task.dueKind);
    (row.cells[phase] ??= []).push(task);
    rows.set(key, row);
  }
  for (const row of rows.values()) {
    for (const tasks of Object.values(row.cells)) tasks?.sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
  }
  return [...rows.values()].sort(
    (a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role) || compareNames(a.person?.name ?? "", b.person?.name ?? ""),
  );
};

/**
 * Open and its date has passed — the server's rule for the process card and Home. A waiting task is not late: it gets
 * today's date when it opens.
 */
export const isOverdue = (task: Task, today: string): boolean =>
  task.status === "OPEN" && Boolean(task.dueDate) && (task.dueDate ?? "") < today;

/**
 * "{done} of {total} done": a canceled task is not counted either way. A canceled process keeps the number it had, since
 * canceling it canceled what was open.
 */
export const progressOf = ({ tasks, canceledOfTasks }: Pick<Process, "tasks" | "canceledOfTasks">, today: string) => {
  const counted = tasks.filter((task) => task.status !== "CANCELLED");
  return {
    done: counted.filter((task) => task.status === "DONE").length,
    total: canceledOfTasks ?? counted.length,
    overdue: tasks.filter((task) => isOverdue(task, today)).length,
  };
};

/**
 * A task the person does on their link page while they have no account: theirs, and due before day 1 — "by the start
 * day" or dated earlier.
 */
export const isOnLinkPage = (process: Pick<Process, "type" | "anchorDate" | "link">, task: Task): boolean =>
  process.type === "ONBOARDING" &&
  process.link !== null &&
  task.assigneeKind === "TARGET" &&
  (task.dueKind === "BEFORE_START" || (Boolean(task.dueDate) && (task.dueDate ?? "") < process.anchorDate.slice(0, 10)));
