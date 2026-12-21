import type { AutomationDefinition, StepSpec } from "@/models/automations";
import { partialMock } from "@/test/types";
import { leavingChoice } from "./OtherTriggerFields";

const rule = (...steps: Partial<StepSpec>[]) =>
  partialMock<AutomationDefinition>({ steps: steps.map((s, i) => ({ id: `s${i}`, ...s }) as StepSpec) });

describe("leavingChoice", () => {
  it("offers no policy note when the rule grants no policy", () => {
    expect(leavingChoice(rule({ type: "ASSIGN" }))).toBe("NONE");
  });

  it("drops the choice when a policy is all the rule gives", () => {
    expect(leavingChoice(rule({ type: "GRANT_TIME_OFF_POLICY" }, { type: "NOTIFY" }))).toBe("POLICY_ONLY");
  });

  it("keeps the choice for the rest when the rule also assigns something", () => {
    expect(leavingChoice(rule({ type: "GRANT_TIME_OFF_POLICY" }, { type: "ASSIGN" }))).toBe("CHOOSE");
  });

  it("ignores a step set to skip", () => {
    expect(leavingChoice(rule({ type: "GRANT_TIME_OFF_POLICY" }, { type: "ASSIGN", skipped: true }))).toBe("POLICY_ONLY");
  });
});
