import { hrisEmployeeTimeOffBalancesService } from "@/api/modules/timeOff/employeeTimeOffBalances/services";
import { cut, type Operation } from "../operation";
import { policyNames } from "./names";

/** A person's balances, per policy, with the policy's name. */
export const getTimeOffBalances: Operation<{ personId: string }> = {
  name: "get_time_off_balances",
  description:
    "Reads a person's time-off balances per policy: what is left, what pending requests reserve, and what remains after them.",
  kind: "read",
  doors: ["panel", "mcp"],
  inputSchema: {
    type: "object",
    properties: { personId: { type: "string", format: "uuid" } },
    required: ["personId"],
    additionalProperties: false,
  },
  handler: async ({ personId }) => {
    const [balances, name] = await Promise.all([
      hrisEmployeeTimeOffBalancesService.listByUserId(personId),
      policyNames(),
    ]);
    return cut(
      balances.map((b) => ({
        assignmentId: b.assignmentId,
        policyId: b.policyId,
        policyName: name(b.policyId),
        policyColor: name.color(b.policyId),
        periodStart: b.periodStart,
        periodEnd: b.periodEnd,
        current: b.currentBalance,
        pending: b.pendingBalance,
      })),
    );
  },
};
