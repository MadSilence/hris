import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { hrisTimeOffPoliciesService } from "@/api/modules/timeOff/timeOffPolicies/services";

jest.mock("@/api/clients/hrisApiClient/hrisApiClient", () => ({ hrisApiClient: { get: jest.fn() } }));

const answers: Record<string, unknown> = {
  "/time-off/policies/p1": { id: "p1", name: "Vacation" },
  "/time-off/policies/p1/request-rules": { pastLimitDays: 7 },
  "/time-off/policies/p1/edit-rules": { managerCanEditTeamRequests: true },
  "/time-off/policies/p1/eligibility": { eligibilityDelayValue: 6 },
  "/time-off/policies/p1/accrual": { accrualCap: 30 },
  "/time-off/policies/p1/tenure-rules": [{ yearsOfService: 5, bonusDays: 2 }],
};

describe("the settings of a policy", () => {
  it("puts every part where a save takes it", async () => {
    jest.mocked(hrisApiClient.get).mockImplementation(async (path: string) => answers[path] as never);
    expect(await hrisTimeOffPoliciesService.settings("p1")).toEqual({
      policy: { id: "p1", name: "Vacation" },
      requestRules: { pastLimitDays: 7 },
      editRules: { managerCanEditTeamRequests: true },
      eligibility: { eligibilityDelayValue: 6 },
      accrual: { accrualCap: 30 },
      tenureRules: { tenureRules: [{ yearsOfService: 5, bonusDays: 2 }] },
    });
  });

  it("is refused whole when one part is", async () => {
    jest.mocked(hrisApiClient.get).mockImplementation(async (path: string) => {
      if (path.endsWith("/accrual")) throw new Error("down");
      return answers[path] as never;
    });
    await expect(hrisTimeOffPoliciesService.settings("p1")).rejects.toThrow("down");
  });
});
