import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import type { Task } from "@/models/lifecycle";
import { taskTitle } from "@/api/modules/operations/read/names";
import { displayName } from "@/models/user/personName";
import { phrase, type Words } from "@/models/proposals/proposalWords";
import type { ProposalChange } from "../dto";
import type { ProposalKind } from "./proposalKind";

export type TaskChangeArgs = { taskId: string; processId?: string; dueDate?: string; assigneeId?: string };

/** The task as its reader sees it: on their own list, on everybody's where they have one, or in its process. */
const findTask = async (taskId: string, processId?: string): Promise<Task | null> => {
  if (processId) return (await hrisApiLifecycleService.getProcess(processId)).tasks.find((t) => t.id === taskId) ?? null;
  const mine = await hrisApiLifecycleService.tasksPage({ view: "MINE" });
  const own = mine.tasks.find((t) => t.id === taskId);
  if (own || !mine.canSeeAll) return own ?? null;
  return (await hrisApiLifecycleService.tasksPage({ view: "ALL" })).tasks.find((t) => t.id === taskId) ?? null;
};

const live = (task: Task) => task.status === "OPEN" || task.status === "WAITING";
const dueOf = (iso: string | null): Words => (iso ? phrase("value.date", { date: { date: iso } }) : "");

/** What the change comes to once what is already so is left out. */
const changeOf = (task: Task, { dueDate, assigneeId }: TaskChangeArgs) => ({
  dueDate: dueDate && dueDate !== task.dueDate ? dueDate : null,
  assigneeId: assigneeId && assigneeId !== task.assignee?.id ? assigneeId : null,
});

const NOT_YOURS = "The reader may not change this task: whoever wrote it, runs its process or looks after the person it is about does that.";

const refusalOf = async (task: Task, change: ReturnType<typeof changeOf>): Promise<string | null> => {
  if (!live(task)) return "This task is no longer open.";
  if (!change.dueDate && !change.assigneeId) return "Nothing would change: the task is already so.";
  if (change.dueDate && task.canMoveDue === false) return NOT_YOURS;
  if (!change.assigneeId) return null;
  // Giving a process's task away is a right of its own, which the task does not carry.
  if (task.processId) return (await hrisApiLifecycleService.getProcess(task.processId)).capabilities.canReassign ? null : NOT_YOURS;
  if (task.canMoveDue === false) return NOT_YOURS;
  return task.kind === "TODO" && task.source !== "NOTE" ? null : "This task is asked of one person and cannot be given to somebody else.";
};

/** A new day or a new doer for one open task. */
export const taskChangeKind: ProposalKind<TaskChangeArgs> = {
  operation: "propose_task_change",
  preview: async (args) => {
    const task = await findTask(args.taskId, args.processId);
    if (!task) {
      return {
        title: phrase("title.taskChange", { title: "" }),
        changes: [],
        blocked: "There is no such open task among those you see. For a task of an onboarding or offboarding give its processId, from get_onboarding_status.",
        fingerprint: "",
      };
    }
    const change = changeOf(task, args);
    const to = change.assigneeId ? await hrisApiUsersService.getUser(change.assigneeId) : null;
    const blocked = await refusalOf(task, change);
    const changes: ProposalChange[] = [
      ...(to ? [{ name: phrase("row.assignee"), from: task.assignee?.name ?? "", to: displayName(to), face: { avatarUrl: to.avatarUrl ?? null } }] : []),
      ...(change.dueDate ? [{ name: phrase("row.due"), from: dueOf(task.dueDate), to: dueOf(change.dueDate) }] : []),
    ];
    return {
      title: phrase("title.taskChange", { title: taskTitle(task) }),
      changes: [{ name: phrase("row.about"), from: "", to: task.subject.name ?? "" }, ...changes],
      ...(blocked ? { blocked } : {}),
      fingerprint: JSON.stringify({ title: task.title, status: task.status, due: task.dueDate, assignee: task.assignee?.id ?? null }),
    };
  },
  apply: async (args) => {
    const task = await findTask(args.taskId, args.processId);
    if (!task) throw new Error("The task went between the card's check and its change");
    const { dueDate, assigneeId } = changeOf(task, args);
    if (!assigneeId) return dueDate ? hrisApiLifecycleService.moveTaskDue(task.id, dueDate) : undefined;
    if (!task.processId) return hrisApiLifecycleService.reassignTask(task.id, { assigneeUserId: assigneeId, dueDate });
    await hrisApiLifecycleService.updateProcessTask(task.processId, task.id, { assigneeKind: "SPECIFIC_USER", assigneeUserId: assigneeId, dueDate });
    return { id: task.id, link: `/processes/${task.processId}` };
  },
};
