import { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { TimeOffRequestUnit } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto";
import { defaultPolicyWizardValues, inUnit, withRule } from "./policyWizardTypes";

const days = {
  ...defaultPolicyWizardValues,
  unit: TimeOffPolicyUnit.Days,
  yearlyQuota: "25",
  carryoverLimit: "",
  reqMinRequestUnit: TimeOffRequestUnit.HalfDay,
  tenureRules: [{ yearsOfService: "5", bonusDays: "2" }],
};

describe("inUnit — a policy moved between days and hours", () => {
  it("turns every amount over by the company's day, and leaves blanks and years alone", () => {
    const hours = inUnit(days, TimeOffPolicyUnit.Hours, 7.5);
    expect(hours.yearlyQuota).toBe("187.5");
    expect(hours.carryoverLimit).toBe("");
    expect(hours.tenureRules).toEqual([{ yearsOfService: "5", bonusDays: "15" }]);
    expect(hours.reqMinRequestUnit).toBe(TimeOffRequestUnit.Hours);
  });

  it("comes back to what it was", () => {
    const back = inUnit(inUnit(days, TimeOffPolicyUnit.Hours, 8), TimeOffPolicyUnit.Days, 8);
    expect(back).toEqual(days);
  });

  it("keeps a policy of whole days whole, and does nothing in its own unit", () => {
    const whole = { ...days, reqMinRequestUnit: TimeOffRequestUnit.FullDay };
    expect(inUnit(whole, TimeOffPolicyUnit.Hours, 8).reqMinRequestUnit).toBe(TimeOffRequestUnit.FullDay);
    expect(inUnit(days, TimeOffPolicyUnit.Days, 8)).toBe(days);
  });
});

describe("withRule — what a rule starts with", () => {
  it("fills in amounts of leave in the policy's own unit, and spans of days as days", () => {
    const hours = { ...days, unit: TimeOffPolicyUnit.Hours };
    expect(withRule(hours, "balanceLimit", 8).accrualCap).toBe("240");
    expect(withRule(hours, "longest", 7.5).reqMaxDurationPerRequest).toBe("75");
    expect(withRule(hours, "advance", 8).reqDefaultNoticeDays).toBe("14");
    expect(withRule(days, "balanceLimit", 8).accrualCap).toBe("30");
  });
});
