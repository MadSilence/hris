import { render } from "@testing-library/react";
import { TimeOffPolicyCountingMode, TimeOffPolicyRenewalType } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { TimeOffRuleBreaks } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto/TimeOffRuleBreaks";
import { defaultPolicyWizardValues, type PolicyWizardValues } from "./policyWizardTypes";
import { usePolicySentences } from "./usePolicySentences";

const Said = ({ values, of }: { values: PolicyWizardValues; of: "days" | "requests" }) => {
  const sentences = usePolicySentences(values, (_, words) => words);
  return <>{sentences[of].map((one, i) => <p key={i}>{one}</p>)}</>;
};
const said = (over: Partial<PolicyWizardValues>, of: "days" | "requests") =>
  render(<Said values={{ ...defaultPolicyWizardValues, ...over }} of={of} />).container.textContent;

describe("the policy page's sentences", () => {
  it("say what a broken rule does, with no rules set too", () => {
    const asks = said({}, "requests");
    const stops = said({ reqRuleBreaks: TimeOffRuleBreaks.Stop }, "requests");
    expect(asks).toContain("If a rule is broken");
    expect(stops).toContain("If a rule is broken");
    expect(asks).not.toBe(stops);
  });

  it("give long leave in years", () => {
    const once = { countingMode: TimeOffPolicyCountingMode.CalendarDays, renewalType: TimeOffPolicyRenewalType.Manual };
    expect(said({ ...once, yearlyQuota: "360" }, "days")).toContain("People get 1 year, once.");
    expect(said({ ...once, yearlyQuota: "100" }, "days")).toContain("People get 100 calendar days, once.");
  });
});
