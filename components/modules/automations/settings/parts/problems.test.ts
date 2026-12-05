import { translatorFor } from "@/test/nextIntl";
import type { AutomationProblem } from "@/models/automations";
import { problemText, type SettingsTranslator } from "./problems";

const t = translatorFor("automationsSettings") as unknown as SettingsTranslator;
const gone = (field: string | null): AutomationProblem => ({ stepId: "s2", field, code: "AU00006", message: "gone" });

describe("what a step says when what it pointed to is gone (WALK_QUESTIONS § 67, 2026-12-05)", () => {
  it("says a form or a policy can come back by unarchiving", () => {
    expect(problemText(t, gone("formId"))).toBe("This form is archived or deleted. Pick another, or unarchive it.");
    expect(problemText(t, gone("policyId"))).toBe("This policy is archived or deleted. Pick another, or unarchive it.");
  });

  it("says the rest neutrally, never that a field was removed", () => {
    expect(problemText(t, gone("assignableId"))).toBe("What this pointed to is gone. Pick another.");
  });
});
