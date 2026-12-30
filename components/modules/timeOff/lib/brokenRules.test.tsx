import { renderHook } from "@testing-library/react";
import { acceptedOf, isAgainstPolicy, useBrokenRuleWords } from "./brokenRules";
import type { TimeOffBrokenRuleDTO } from "@/api/modules/timeOff/timeOffRequests/dto";

const words = () => renderHook(() => useBrokenRuleWords()).result.current;
const short: TimeOffBrokenRuleDTO = { rule: "BALANCE", limit: 0, actual: 5, available: 3, unit: "DAYS" };
const late: TimeOffBrokenRuleDTO = { rule: "NOTICE", limit: 14, actual: 4, unit: "DAYS" };

describe("broken rules in words", () => {
  it("says every rule on a card", () => {
    const { brief } = words();
    expect(brief([{ rule: "SHORTEST", limit: 3, actual: 1, unit: "DAYS" }], "Lena")).toBe("1 day, the rule is at least 3");
    expect(brief([{ rule: "LONGEST", limit: 8, actual: 12, unit: "HOURS" }], "Lena")).toBe("12 hours in a row, the rule is 8");
    expect(brief([{ rule: "GAP", limit: 30, actual: 1, unit: "DAYS" }], "Lena")).toBe("1 day between requests, the rule is 30");
    expect(brief([{ rule: "PAST_LIMIT", limit: 30, actual: 40, unit: "DAYS" }], "Lena")).toBe("40 days back, the rule is 30");
    expect(brief([{ rule: "PAST", actual: 2, unit: "DAYS" }], "Lena")).toBe("2 days back, the rule is no past days");
    expect(brief([{ rule: "WAITING_PERIOD", date: "2027-03-12" }], "Lena")).toMatch(/^Lena can ask from 12 Mar[^,]*$/);
  });

  it("is honest about a floor under zero", () => {
    const { filed, brief } = words();
    const below = { ...short, limit: -2, actual: 9 };
    expect(filed(below, { name: "Lena", policy: "Vacation" }))
      .toBe("Lena has 3 days left. This request needs 9, and Vacation can’t go below −2 days");
    expect(brief([below], "Lena")).toBe("4 days more than the policy allows");
  });

  it("fits a card: the first rule and how many more", () => {
    const { brief } = words();
    expect(brief([short], "Lena")).toBe("2 days more than Lena has");
    expect(brief([late, short], "Lena")).toBe("asked 4 days ahead, the rule is 14, and 1 more rule");
    expect(brief([], "Lena")).toBeNull();
  });
});

describe("what Approve anyway agrees to", () => {
  it("is what the reader was shown", () => {
    expect(isAgainstPolicy(undefined)).toBe(false);
    expect(acceptedOf({ shortBalance: false, brokenRules: [] })).toEqual({ acceptShortBalance: false, acceptRuleBreaks: false });
    expect(acceptedOf({ shortBalance: false, brokenRules: [late] })).toEqual({ acceptShortBalance: false, acceptRuleBreaks: true });
    expect(acceptedOf({ shortBalance: true, brokenRules: [short] })).toEqual({ acceptShortBalance: true, acceptRuleBreaks: true });
  });
});
