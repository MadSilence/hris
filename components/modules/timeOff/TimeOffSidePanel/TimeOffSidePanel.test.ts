import { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { partialMock } from "@/test/types";
import type { EmployeeTimeOffBalance, TimeOffPolicy } from "@/models/timeOff";
import { panelOrder, standingsOf, type PolicyStanding } from "./TimeOffSidePanel";

const standing = (over: Partial<PolicyStanding>): PolicyStanding => ({
  policyId: over.name ?? "p",
  name: "Policy",
  color: null,
  unlimited: false,
  unit: TimeOffPolicyUnit.Days,
  left: 0,
  used: 0,
  vacation: false,
  ...over,
});

describe("panelOrder — the owner's order of a person's balances", () => {
  it("puts a vacation policy first, however little it was used", () => {
    const order = panelOrder([
      standing({ name: "Sick", used: 9, left: 1 }),
      standing({ name: "Vacation Poland", vacation: true, used: 0, left: 26 }),
    ]);
    expect(order.map((s) => s.name)).toEqual(["Vacation Poland", "Sick"]);
  });

  it("of several vacation policies, the one with more days left leads", () => {
    const order = panelOrder([
      standing({ name: "Vacation A", vacation: true, left: 3 }),
      standing({ name: "Vacation B", vacation: true, left: 20 }),
    ]);
    expect(order.map((s) => s.name)).toEqual(["Vacation B", "Vacation A"]);
  });

  it("orders the rest by use, and keeps every policy — an unused unlimited one last", () => {
    const order = panelOrder([
      standing({ name: "Training", used: 1, left: 4 }),
      standing({ name: "Sick", used: 5, left: 5 }),
      standing({ name: "Parental", unlimited: true, used: 0 }),
    ]);
    expect(order.map((s) => s.name)).toEqual(["Sick", "Training", "Parental"]);
  });
});

describe("standingsOf — long leave", () => {
  const policy = partialMock<TimeOffPolicy>({
    id: "p", name: "Parental leave", yearlyQuota: 1080, unlimitedQuota: false,
    unit: "DAYS" as TimeOffPolicy["unit"], countingMode: "CALENDAR_DAYS" as TimeOffPolicy["countingMode"],
    renewalType: "MANUAL" as TimeOffPolicy["renewalType"],
  });
  const longOf = (availableBalance: number, usedBalance: number) =>
    standingsOf(
      [partialMock<EmployeeTimeOffBalance>({ policyId: "p", periodStart: "2026-01-01", periodEnd: null, availableBalance, usedBalance })],
      new Map([["p", policy]]), "2026-06-01", "",
    )[0].long;

  it("reads in years while whole, in days once part of it is used or the amount is another", () => {
    expect(longOf(1080, 0)).toEqual({ unit: "years", count: 3 });
    expect(longOf(720, 360)).toBeNull();
    expect(longOf(714, 0)).toBeNull();
  });
});
