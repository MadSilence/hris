import type { Process, Ref, Task } from "@/models/lifecycle";
import { phaseOfDate, type Phase } from "@/components/modules/lifecycle/shared/phaseGrid";

/** Who a row of the board is: the person, the process's manager, its mentor, or somebody named. */
export type BoardRole = "TARGET" | "ONBOARDING_MANAGER" | "MENTOR" | "OTHER";

export type BoardRow = {
  key: string;
  role: BoardRole;
  person: Ref | null;
  /** Somebody who has left; `leftOn` is their last working day when they have one. */
  left: boolean;
  leftOn: string | null;
  cells: Partial<Record<Phase, Task[]>>;
};

const ROLE_ORDER: BoardRole[] = ["TARGET", "ONBOARDING_MANAGER", "MENTOR", "OTHER"];

const roleOf = (task: Task): BoardRole =>
  task.assigneeKind === "TARGET" || task.assigneeKind === "ONBOARDING_MANAGER" || task.assigneeKind === "MENTOR"
    ? task.assigneeKind
    : "OTHER";

/**
 * The board's rows: one per role the template speaks of (the person, the manager, the mentor), then one per named
 * person, each task in the phase its date falls in. Every task is placed — nothing folds.
 */
export const boardRows = (process: Pick<Process, "type" | "anchorDate" | "tasks">): BoardRow[] => {
  const rows = new Map<string, BoardRow>();
  for (const task of process.tasks) {
    const role = roleOf(task);
    const key = role === "OTHER" ? `person:${task.assignee?.id ?? "nobody"}` : role;
    const row = rows.get(key) ?? { key, role, person: task.assignee, left: Boolean(task.assignee?.left), leftOn: task.assignee?.leftOn ?? null, cells: {} };
    if (!row.person && task.assignee) row.person = task.assignee;
    const phase = phaseOfDate(process.type, process.anchorDate, task.dueDate, task.dueKind);
    (row.cells[phase] ??= []).push(task);
    rows.set(key, row);
  }
  for (const row of rows.values()) {
    for (const tasks of Object.values(row.cells)) tasks?.sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
  }
  return [...rows.values()].sort(
    (a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role) || (a.person?.name ?? "").localeCompare(b.person?.name ?? ""),
  );
};

const live = (task: Task) => task.status === "OPEN" || task.status === "WAITING";

/** Open and late: its date has passed. */
export const isOverdue = (task: Task, today: string): boolean => live(task) && Boolean(task.dueDate) && (task.dueDate ?? "") < today;

/** "{done} of {total} done": a canceled task is not counted either way. */
export const progressOf = (tasks: Task[], today: string) => {
  const counted = tasks.filter((task) => task.status !== "CANCELLED");
  return {
    done: counted.filter((task) => task.status === "DONE").length,
    total: counted.length,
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
