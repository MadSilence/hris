import { hrisTimeOffRequestsService } from "@/api/modules/timeOff/timeOffRequests/services";
import { cut, type Operation } from "../operation";
import { policyNames } from "./names";
import { requestView } from "./listTimeOffRequests";

/** R6 — the reader's own approval queue. */
export const listRequestsAwaitingMe: Operation = {
  name: "list_requests_awaiting_me",
  description: "Lists the time-off requests waiting for your decision.",
  kind: "read",
  doors: ["panel", "mcp"],
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
  handler: async () => {
    const [requests, name] = await Promise.all([hrisTimeOffRequestsService.listAwaitingMe(), policyNames()]);
    return cut(requests.map((r) => requestView(r, name)));
  },
};
