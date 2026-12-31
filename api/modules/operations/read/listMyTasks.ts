import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";
import type { Ref } from "@/models/lifecycle";
import { cut, NOT_VISIBLE, type Operation } from "../operation";
import { taskTitle } from "./names";

const named = (ref: Ref | null) => ref && { id: ref.id, name: ref.name ?? NOT_VISIBLE };

/** The caller's own open tasks, as the Tasks page lists them. */
export const listMyTasks = {
  name: "list_my_tasks",
  description: "Lists your open tasks: what each asks, whom it is about, and when it is due.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "switched",
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
  handler: async () => {
    const page = await hrisApiLifecycleService.tasksPage({ view: "MINE" });
    return cut(
      page.tasks.map((t) => ({
        id: t.id,
        title: taskTitle(t),
        kind: t.kind,
        status: t.status,
        about: named(t.subject),
        dueDate: t.dueDate,
        dueReached: t.dueReached,
        processType: t.processType,
        ...(t.processId ? { processId: t.processId } : {}),
      })),
    );
  },
} satisfies Operation;
