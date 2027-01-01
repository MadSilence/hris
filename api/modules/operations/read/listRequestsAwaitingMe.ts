import { hrisTimeOffRequestsService } from "@/api/modules/timeOff/timeOffRequests/services";
import { cut, LIST_LIMIT, type Operation } from "../operation";
import { peopleNames, policyNames } from "./names";
import { requestView } from "./listTimeOffRequests";

/** The reader's own approval queue. */
export const listRequestsAwaitingMe = {
  name: "list_requests_awaiting_me",
  description: "Lists the time-off requests waiting for your decision.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "switched",
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
  handler: async () => {
    const [requests, name] = await Promise.all([hrisTimeOffRequestsService.listAwaitingMe(), policyNames()]);
    // A request names its person by id only; whoever decides a request may see who asked.
    const person = await peopleNames(requests.slice(0, LIST_LIMIT).map((r) => r.userId));
    return cut(requests.map((r) => ({ ...requestView(r, name), personName: person(r.userId) })));
  },
} satisfies Operation;
