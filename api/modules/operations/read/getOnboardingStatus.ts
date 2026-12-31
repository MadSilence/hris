import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";
import type { ProcessSummary, Ref, Task } from "@/models/lifecycle";
import { cut, NOT_VISIBLE, type Operation } from "../operation";

type Args = { personId?: string; type?: "ONBOARDING" | "OFFBOARDING"; finished?: boolean };

const named = (ref: Ref | null | undefined) => (ref ? (ref.name ?? NOT_VISIBLE) : null);

const summary = (p: ProcessSummary) => ({
  processId: p.id,
  type: p.type,
  status: p.status,
  personId: p.target.id,
  personName: named(p.target),
  template: p.templateName,
  [p.type === "ONBOARDING" ? "startDate" : "lastWorkingDay"]: p.anchorDate,
  tasks: p.taskCount,
  open: p.openTaskCount,
  overdue: p.overdueTaskCount,
  ...(p.doneTaskCount === undefined ? {} : { done: p.doneTaskCount }),
  onboardingManager: named(p.manager),
  mentor: named(p.mentor),
  closedAt: p.closedAt,
  link: `/processes/${p.id}`,
});

const openTask = (t: Task) => ({
  taskId: t.id,
  title: t.title,
  assignee: named(t.assignee),
  ...(t.assignee?.left ? { assigneeLeft: true } : {}),
  dueDate: t.dueDate,
  ...(t.status === "WAITING" ? { waitsFor: t.waitingFor.map((w) => w.name ?? NOT_VISIBLE) } : {}),
});

/** How the onboardings and offboardings go; about one person, what is still open in theirs. */
export const getOnboardingStatus: Operation<Args> = {
  name: "get_onboarding_status",
  description:
    "Says how onboardings and offboardings are going, as the Lifecycle page lists them: who, the start day or the last working day, how many tasks there are, are open and are overdue, and who runs it. Give personId for one person's: each still running then also lists its open tasks with who does each, when it is due and what it waits for. The running ones unless finished is true.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "unread",
  inputSchema: {
    type: "object",
    properties: {
      personId: { type: "string", format: "uuid", description: "The person being onboarded or leaving." },
      type: { type: "string", enum: ["ONBOARDING", "OFFBOARDING"] },
      finished: { type: "boolean", description: "The finished ones instead of the running ones." },
    },
    additionalProperties: false,
  },
  handler: async ({ personId, type, finished = false }) => {
    const rows = (await hrisApiLifecycleService.listProcesses({ finished, userId: personId ?? null })).filter((p) => !type || p.type === type);
    if (!personId || finished) return cut(rows.map(summary));
    return cut(
      await Promise.all(
        rows.map(async (row) => {
          const { tasks } = await hrisApiLifecycleService.getProcess(row.id);
          return { ...summary(row), openTasks: cut(tasks.filter((t) => t.status === "OPEN" || t.status === "WAITING").map(openTask)) };
        }),
      ),
    );
  },
};
