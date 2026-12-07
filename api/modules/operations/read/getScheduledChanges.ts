import { hrisUserScheduledChangesService } from "@/api/modules/users/modules/scheduledChanges/services";
import { cut, type Operation } from "../operation";

/** R10 — what is already planned for a person. */
export const getScheduledChanges: Operation<{ personId: string }> = {
  name: "get_scheduled_changes",
  description: "Lists the changes already scheduled for a person, each with the day it takes effect.",
  kind: "read",
  doors: ["panel", "mcp"],
  inputSchema: {
    type: "object",
    properties: { personId: { type: "string", format: "uuid" } },
    required: ["personId"],
    additionalProperties: false,
  },
  handler: async ({ personId }) => {
    const changes = await hrisUserScheduledChangesService.listByUserId(personId);
    return cut(
      changes.map((c) => ({
        id: c.id,
        kind: c.kind,
        what: c.labelKey,
        effectiveAt: c.effectiveAt,
        scheduledBy: c.scheduledBy?.name ?? null,
      })),
    );
  },
};
