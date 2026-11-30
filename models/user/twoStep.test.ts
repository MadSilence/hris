import type { useTranslations } from "next-intl";
import { translatorFor } from "@/test/nextIntl";
import { formatTwoStep, isTwoStepState, TWO_STEP_STATES } from "./twoStep";

const tCommon = translatorFor("common") as unknown as ReturnType<typeof useTranslations<"common">>;

describe("two-step login states", () => {
  it("names every state the backend sends (FieldRegistry.TWO_STEP_STATES)", () => {
    expect(TWO_STEP_STATES).toEqual(["ON", "ON_REQUIRED", "OFF", "OFF_REQUIRED"]);
    expect(TWO_STEP_STATES.map((s) => formatTwoStep(tCommon, s))).toEqual([
      "On", "On, required", "Off", "Required, not set up",
    ]);
  });

  it("returns an unknown code as it is, and does not call it a state", () => {
    expect(isTwoStepState("MAYBE")).toBe(false);
    expect(isTwoStepState(null)).toBe(false);
    expect(formatTwoStep(tCommon, "MAYBE")).toBe("MAYBE");
  });
});
