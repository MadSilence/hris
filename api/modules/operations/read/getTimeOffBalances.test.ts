/**
 * @jest-environment node
 */
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto/LeaveTypeCategory";

const balances = jest.fn();
jest.mock("@/api/modules/timeOff/employeeTimeOffBalances/services", () => ({
  hrisEmployeeTimeOffBalancesService: { listByUserId: (...args: unknown[]) => balances(...args) },
}));
const policies = jest.fn();
jest.mock("@/api/modules/timeOff/timeOffPolicies/services", () => ({
  hrisTimeOffPoliciesService: { list: () => policies() },
}));

import { withHealthData, WITHHELD } from "../healthScope";
import { runOperation } from "../registry";

type Result = { items: { policyName: string }[]; total: number };

const ME = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";

const balance = (policyId: string) => ({
  assignmentId: `as-${policyId}`,
  policyId,
  periodStart: "2026-01-01",
  periodEnd: "2026-12-31",
  currentBalance: 5,
  pendingBalance: 0,
});

beforeEach(() => {
  balances.mockResolvedValue([balance("annual"), balance("sick")]);
  policies.mockResolvedValue([
    { id: "annual", name: "Annual leave", leaveTypeCategory: LeaveTypeCategory.Vacation },
    { id: "sick", name: "Sick leave", leaveTypeCategory: LeaveTypeCategory.Sick },
  ]);
});

const read = (personId: string, health = false) =>
  withHealthData(health, () => runOperation("panel", "get_time_off_balances", { personId }), ME) as Promise<Result>;

describe("get_time_off_balances", () => {
  it("leaves the reader's own withheld policy out, neither named nor counted", async () => {
    const own = await read(ME);

    expect(own.items.map((i) => i.policyName)).toEqual(["Annual leave"]);
    expect(own.total).toBe(1);
  });

  it("keeps somebody else's withheld policy as a counted, unnamed row", async () => {
    const theirs = await read(OTHER);

    expect(theirs.items.map((i) => i.policyName)).toEqual(["Annual leave", WITHHELD]);
  });

  it("names the reader's own sick leave where the company allows health data", async () => {
    const own = await read(ME, true);

    expect(own.items.map((i) => i.policyName)).toEqual(["Annual leave", "Sick leave"]);
  });
});
