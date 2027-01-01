import { hrisUserScheduledChangesService } from "@/api/modules/users/modules/scheduledChanges/services";
import { cut, type Operation } from "../operation";
import { changeWords } from "./scheduledChange";

/** What is already planned for a person. */
export const getScheduledChanges = {
  name: "get_scheduled_changes",
  description: "Lists the changes already scheduled for a person, each with the day it takes effect.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "switched",
  inputSchema: {
    type: "object",
    properties: { personId: { type: "string", format: "uuid" } },
    required: ["personId"],
    additionalProperties: false,
  },
  handler: async ({ personId }) => {
    const changes = await hrisUserScheduledChangesService.listByUserId(personId);
    const say = await changeWords(changes);
    return cut(changes.map((c) => ({ id: c.id, ...say(c), subject: c.subject })));
  },
} satisfies Operation<{ personId: string }>;
