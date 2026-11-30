import type { useTranslations } from "next-intl";

type CommonT = ReturnType<typeof useTranslations<"common">>;

/**
 * `sys:two_step` — a person's two-step login (MFA_DESIGN.md § 6, FIXES_AND_FOUNDATION_PLAN.md B1): a factor in use or
 * not, and whether the company's requirement covers them. The backend computes it (`TwoStepSql`) and nobody writes
 * it; the vocabulary mirrors `FieldRegistry.TWO_STEP_STATES`.
 */
export const TWO_STEP_STATES = ["ON", "ON_REQUIRED", "OFF", "OFF_REQUIRED"] as const;
export type TwoStepState = (typeof TWO_STEP_STATES)[number];

export const TWO_STEP_KEYS = {
  ON: "twoStep.on",
  ON_REQUIRED: "twoStep.onRequired",
  OFF: "twoStep.off",
  OFF_REQUIRED: "twoStep.offRequired",
} as const satisfies Record<TwoStepState, string>;

export const isTwoStepState = (value: string | null | undefined): value is TwoStepState =>
  !!value && (TWO_STEP_STATES as readonly string[]).includes(value);

/** The reader's words for a state, from `t = useTranslations("common")`; an unknown code is returned as it is. */
export const formatTwoStep = (t: CommonT, value: string): string =>
  isTwoStepState(value) ? t(TWO_STEP_KEYS[value]) : value;
