import { hrisTimeOffRequestsService } from "@/api/modules/timeOff/timeOffRequests/services";
import type { Operation } from "../operation";

type Args = { personId: string; assignmentId: string; startDate: string; endDate: string };

/** R7 — what a request would charge and whom it overlaps. The model never counts working days itself. */
export const checkTimeOff: Operation<Args> = {
  name: "check_time_off",
  description:
    "Says how many days a request for these dates would charge under a policy assignment, and which requests it overlaps. Use it instead of counting days.",
  kind: "read",
  doors: ["panel", "mcp"],
  inputSchema: {
    type: "object",
    properties: {
      personId: { type: "string", format: "uuid" },
      assignmentId: { type: "string", format: "uuid", description: "The person's policy assignment, from get_time_off_balances." },
      startDate: { type: "string", format: "date" },
      endDate: { type: "string", format: "date" },
    },
    required: ["personId", "assignmentId", "startDate", "endDate"],
    additionalProperties: false,
  },
  handler: async ({ personId, assignmentId, startDate, endDate }) => {
    const [duration, overlaps] = await Promise.all([
      hrisTimeOffRequestsService.previewDuration(assignmentId, startDate, endDate),
      hrisTimeOffRequestsService.listOverlaps(personId, startDate, endDate),
    ]);
    return { duration, overlaps };
  },
};
