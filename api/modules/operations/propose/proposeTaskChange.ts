import { taskChangeKind } from "@/api/modules/proposals/kinds";
import { proposing } from "./proposing";

export const proposeTaskChange = proposing(taskChangeKind, {
  health: "switched",
  description:
    "Proposes a new due date, a new doer or both for one open task, and shows it as a card. Nothing changes until the person presses Apply. taskId from list_my_tasks, or from get_onboarding_status together with processId.",
  inputSchema: {
    type: "object",
    properties: {
      taskId: { type: "string", format: "uuid" },
      processId: { type: "string", format: "uuid", description: "The onboarding or offboarding the task belongs to." },
      dueDate: { type: "string", format: "date" },
      assigneeId: { type: "string", format: "uuid", description: "Who does it from now on." },
    },
    required: ["taskId"],
    additionalProperties: false,
  },
});
