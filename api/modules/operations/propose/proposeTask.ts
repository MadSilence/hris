import { taskKind } from "@/api/modules/proposals/kinds";
import { proposing } from "./proposing";

export const proposeTask = proposing(taskKind, {
  health: "none",
  description:
    "Proposes a to-do about one person — for the reader or for someone they name — with a due date, and shows it as a card. Nothing is created until the person presses Apply. personId is whom the task is about, from search_people (or the reader's own id); assigneeId is who does it, the reader when left out.",
  inputSchema: {
    type: "object",
    properties: {
      title: { type: "string", maxLength: 200, description: "What is to be done, as a short line." },
      personId: { type: "string", format: "uuid", description: "Whom the task is about." },
      assigneeId: { type: "string", format: "uuid", description: "Who does it; the reader when left out." },
      dueDate: { type: "string", format: "date" },
    },
    required: ["title", "personId", "dueDate"],
    additionalProperties: false,
  },
});
