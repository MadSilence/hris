/** @jest-environment node */
import { timeOffPolicyAssignmentsRoutes } from "./timeOffPolicyAssignmentsRoutes";

const mockImpact = jest.fn();
jest.mock("@/api/modules/timeOff/timeOffPolicyAssignments/services/hrisTimeOffPolicyAssignmentsService", () => ({
  hrisTimeOffPolicyAssignmentsService: { impact: (...args: unknown[]) => mockImpact(...args) },
}));

const ask = (body: object) =>
  timeOffPolicyAssignmentsRoutes.impact(
    new Request("http://acme.localhost/api", { method: "POST", body: JSON.stringify(body) }),
    "policy-1",
  );

it("passes the first day on: without it nobody is asked what a running period gives", async () => {
  mockImpact.mockResolvedValue({});
  await ask({ userIds: ["u1"], effectiveFrom: "2026-10-01" });
  expect(mockImpact).toHaveBeenLastCalledWith("policy-1", ["u1"], "2026-10-01");
  await ask({ userIds: ["u1"], effectiveFrom: null });
  expect(mockImpact).toHaveBeenLastCalledWith("policy-1", ["u1"], null);
});
