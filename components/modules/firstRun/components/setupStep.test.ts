import { translatorFor } from "@/test/nextIntl";
import { setupStepKey } from "./setupStep";

const t = translatorFor("firstRun");
const words = (stepCode: string | null | undefined) => t(`setup.building.steps.${setupStepKey(stepCode)}`);

describe("the setup step on the progress screen", () => {
  it("words the step from its code", () => {
    expect(words("HOLIDAYS")).toBe("Building your public holiday calendar");
    expect(words("EXAMPLE_DATA")).toBe("Creating your example company");
    expect(words("FINISHING")).toBe("Almost there");
  });

  it.each([["SOMETHING_NEW"], ["constructor"], ["Building your public holiday calendar"], [null], [undefined]])(
    "reads %s, which it has no words for, as the start",
    (stepCode) => expect(words(stepCode)).toBe("Getting started"),
  );
});
