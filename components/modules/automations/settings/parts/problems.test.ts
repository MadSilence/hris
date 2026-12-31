import { translatorFor } from "@/test/nextIntl";
import type { AutomationProblem } from "@/models/automations";
import { problemText, type SettingsTranslator } from "./problems";

const t = translatorFor("automationsSettings") as unknown as SettingsTranslator;
const gone = (field: string | null): AutomationProblem => ({ stepId: "s2", field, code: "AU00006", message: "gone" });

describe("what a step says when what it pointed to is gone", () => {
  it("says a form or a policy can come back by unarchiving", () => {
    expect(problemText(t, gone("formId"))).toBe("This form is archived or deleted. Pick another, or unarchive it.");
    expect(problemText(t, gone("policyId"))).toBe("This policy is off, a draft, archived or deleted. Pick another, or turn this one on.");
  });

  it("says a form is not finished, rather than that one is not picked", () => {
    expect(problemText(t, { stepId: "s2", field: "formId", code: "AU00030", message: "" })).toMatch(/^This form can’t be sent yet/);
  });

  it("says the rest neutrally, never that a field was removed", () => {
    expect(problemText(t, gone("assignableId"))).toBe("What this pointed to is gone. Pick another.");
  });
});
