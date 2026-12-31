import { hrisLeaveTypesService } from "@/api/modules/timeOff/leaveTypes/services";
import { hrisTimeOffPoliciesService } from "@/api/modules/timeOff/timeOffPolicies/services";
import { cut, type Operation } from "../operation";

/** The time-off policies and leave types. */
export const listTimeOffPolicies: Operation = {
  name: "list_time_off_policies",
  description: "Lists the company's time-off policies, each with its status and link, and the leave types.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "none",
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
  handler: async () => {
    const [policies, types] = await Promise.all([hrisTimeOffPoliciesService.list(), hrisLeaveTypesService.list(false)]);
    return {
      policies: cut(policies.map((p) => ({ id: p.id, name: p.name, status: p.status, link: `/settings/time/leave-type/${p.leaveTypeId}/policies/${p.id}` }))),
      leaveTypes: cut(types.map((t) => ({ id: t.id, name: t.name }))),
    };
  },
};
