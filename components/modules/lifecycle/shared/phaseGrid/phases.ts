import type { DueKind, ProcessType } from "@/models/lifecycle";

export type OnboardingPhase = "BEFORE_START" | "DAY_1" | "WEEK_1" | "MONTH_1" | "LATER";
export type OffboardingPhase = "BY_LAST_DAY" | "LAST_DAY" | "AFTER_LAST_DAY";
export type Phase = OnboardingPhase | OffboardingPhase;

export const ONBOARDING_PHASES: OnboardingPhase[] = ["BEFORE_START", "DAY_1", "WEEK_1", "MONTH_1", "LATER"];
export const OFFBOARDING_PHASES: OffboardingPhase[] = ["BY_LAST_DAY", "LAST_DAY", "AFTER_LAST_DAY"];

export const phasesOf = (type: ProcessType): Phase[] => (type === "OFFBOARDING" ? OFFBOARDING_PHASES : ONBOARDING_PHASES);

/** The column of the day everything is counted from — Day 1, or the last day. */
export const isAnchorPhase = (phase: Phase): boolean => phase === "DAY_1" || phase === "LAST_DAY";

/**
 * The phase of a day counted from the anchor: before it, on it, then (onboarding) days 1–6, 7–30, and the rest.
 * "By the start day" is before it.
 */
export const phaseOfOffset = (type: ProcessType, dueKind: DueKind, offsetDays: number | null | undefined): Phase => {
  const n = dueKind === "BEFORE_START" ? -1 : offsetDays ?? 0;
  if (type === "OFFBOARDING") return n < 0 ? "BY_LAST_DAY" : n === 0 ? "LAST_DAY" : "AFTER_LAST_DAY";
  if (n < 0) return "BEFORE_START";
  if (n === 0) return "DAY_1";
  if (n <= 6) return "WEEK_1";
  if (n <= 30) return "MONTH_1";
  return "LATER";
};

const utcDay = (iso: string): number => new Date(`${iso.slice(0, 10)}T00:00:00Z`).getTime();

/** Whole days from the anchor to `dueDate`. */
export const offsetFromAnchor = (anchorDate: string, dueDate: string): number =>
  Math.round((utcDay(dueDate) - utcDay(anchorDate)) / 86_400_000);

/** The phase of a dated task of a running process; one with no date sits with "by the start day". */
export const phaseOfDate = (
  type: ProcessType,
  anchorDate: string,
  dueDate: string | null | undefined,
  dueKind: DueKind = "OFFSET",
): Phase =>
  !dueDate || dueKind === "BEFORE_START"
    ? phaseOfOffset(type, "BEFORE_START", null)
    : phaseOfOffset(type, "OFFSET", offsetFromAnchor(anchorDate, dueDate));
