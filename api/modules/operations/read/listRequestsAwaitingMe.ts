import { hrisTimeOffRequestsService } from "@/api/modules/timeOff/timeOffRequests/services";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { displayName } from "@/models/user/personName";
import { cut, LIST_LIMIT, NOT_VISIBLE, type Operation } from "../operation";
import { policyNames } from "./names";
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
    const ids = [...new Set(requests.slice(0, LIST_LIMIT).map((r) => r.userId))];
    const people = new Map(
      await Promise.all(
        ids.map(async (id) => [id, await hrisApiUsersService.getUser(id).then(displayName, () => NOT_VISIBLE)] as const),
      ),
    );
    return cut(requests.map((r) => ({ ...requestView(r, name), personName: people.get(r.userId) ?? NOT_VISIBLE })));
  },
} satisfies Operation;
