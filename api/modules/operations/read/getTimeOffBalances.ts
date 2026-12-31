import { hrisEmployeeTimeOffBalancesService } from "@/api/modules/timeOff/employeeTimeOffBalances/services";
import { cut, type Operation } from "../operation";
import { isReader, WITHHELD } from "../healthScope";
import { policyNames } from "./names";

/**
 * A person's balances, per policy, with the policy's name. The reader's own withheld policy is left out rather than
 * counted: "1 more you can't see" about one's own leave reads as a secret kept from oneself, and their time off page
 * shows it.
 */
export const getTimeOffBalances = {
  name: "get_time_off_balances",
  description:
    "Reads a person's time-off balances per policy: what is left, what pending requests reserve, and what remains after them.",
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
    const [balances, name] = await Promise.all([
      hrisEmployeeTimeOffBalancesService.listByUserId(personId),
      policyNames(),
    ]);
    const own = isReader(personId);
    return cut(
      balances
        .filter((b) => !own || name(b.policyId) !== WITHHELD)
        .map((b) => ({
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
} satisfies Operation<{ personId: string }>;
