import { hrisUserScheduledChangesService } from "@/api/modules/users/modules/scheduledChanges/services";
import { cut, type Operation } from "../operation";

/** What is already planned for a person. */
export const getScheduledChanges = {
  name: "get_scheduled_changes",
  description: "Lists the changes already scheduled for a person, each with the day it takes effect.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "unread",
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
        fieldId: c.fieldId,
        value: c.value?.name ?? null,
        subject: c.subject,
        scheduledBy: c.scheduledBy?.name ?? null,
      })),
    );
  },
} satisfies Operation<{ personId: string }>;
