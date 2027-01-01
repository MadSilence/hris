import type { ScheduledChange } from "@/models/user/ScheduledChange";
import { formatUserStatus } from "@/models/user/status";
import { NONE_LABEL_KEY } from "@/models/select";
import type { useTranslations } from "next-intl";

type CommonTranslator = ReturnType<typeof useTranslations<"common">>;

/** What a dated assignment touches, as a label names it — a key under `scheduledChanges.things`. */
const ASSIGNABLE_LABELS = {
  OFFICE: "scheduledChanges.things.office",
  LEGAL_ENTITY: "scheduledChanges.things.legalEntity",
  DEPARTMENT: "scheduledChanges.things.department",
  TEAM: "scheduledChanges.things.team",
  JOB: "scheduledChanges.things.job",
  ROLE: "scheduledChanges.things.role",
  PUBLIC_HOLIDAY_CALENDAR: "scheduledChanges.things.holidayCalendar",
} as const;

/** The value a change carries, as a reader reads it: a status by its word, a reference by its name. */
export const valueLabelOf = (tCommon: CommonTranslator, change: ScheduledChange): string => {
  if (!change.value) return "";
  if (change.fieldId === "sys:status") return formatUserStatus(tCommon, change.value.id);
  return change.value.name ?? "";
};

/** One line naming the change — a label, so sentence case. */
export const labelOfChange = (t: CommonTranslator, change: ScheduledChange): string => {
  switch (change.kind) {
    case "TERMINATION":
      return t("scheduledChanges.kind.termination");
    case "EMPLOYMENT_START":
      return t("scheduledChanges.kind.employmentStart");
    case "INVITATION":
      return t("scheduledChanges.kind.invitation");
    case "TASK_DUE":
      return change.subject
        ? t("scheduledChanges.kind.taskDueSubject", { subject: change.subject })
        : t("scheduledChanges.kind.taskDue");
    case "ASSIGNMENT_START":
    case "ASSIGNMENT_END": {
      const type = change.labelKey.split(".")[1] ?? "";
      const thingKey = ASSIGNABLE_LABELS[type as keyof typeof ASSIGNABLE_LABELS];
      const thing = thingKey ? t(thingKey) : t("scheduledChanges.things.assignment");
      const name = valueLabelOf(t, change);
      if (change.kind === "ASSIGNMENT_START") {
        return name
          ? t("scheduledChanges.assignment.startsNamed", { thing, name })
          : t("scheduledChanges.assignment.starts", { thing });
      }
      return name
        ? t("scheduledChanges.assignment.endsNamed", { thing, name })
        : t("scheduledChanges.assignment.ends", { thing });
    }
    default:
      return change.labelKey;
  }
};

/** What Change Date edits, by kind — the day a person reads it as, not the engine's effective day. */
export const rescheduleDateLabelOf = (t: CommonTranslator, change: ScheduledChange): string =>
  change.kind === "TERMINATION" ? t("scheduledChanges.lastWorkingDay") : t("scheduledChanges.sendOn");

/** The fields that hold several values; every other field holds one. */
const MULTI_VALUED = new Set(["sys:role", "sys:team", "sys:calendar"]);

export type FieldValue = { id: string; name: string };

/** One muted "→ new from date" after the current value. */
export type PendingStep = { date: string; label: string };

/**
 * What a field will read, date by date, applying the waiting changes in date order. A date that would leave the field
 * as it was draws nothing.
 */
export const pendingSteps = (
  tCommon: CommonTranslator,
  changes: ScheduledChange[] | undefined,
  fieldId: string,
  current: FieldValue[],
): PendingStep[] => {
  const forField = (changes ?? [])
    .filter((c) => c.fieldId === fieldId && c.operation && c.value)
    .sort((a, b) => a.effectiveAt.localeCompare(b.effectiveAt));
  if (forField.length === 0) return [];

  const multi = MULTI_VALUED.has(fieldId);
  const nameOf = (values: FieldValue[]) =>
    values.length === 0 ? tCommon(NONE_LABEL_KEY) : values.map((v) => v.name).join(", ");

  let values = [...current];
  let lastLabel = nameOf(values);
  const steps: PendingStep[] = [];

  const dates = Array.from(new Set(forField.map((c) => c.effectiveAt)));
  for (const date of dates) {
    for (const change of forField.filter((c) => c.effectiveAt === date)) {
      if (!change.value) continue;
      const value: FieldValue = { id: change.value.id, name: valueLabelOf(tCommon, change) };
      if (change.operation === "SET" || (change.operation === "ADD" && !multi)) {
        values = [value];
      } else if (change.operation === "ADD") {
        if (!values.some((v) => v.id === value.id)) values = [...values, value];
      } else {
        values = values.filter((v) => v.id !== value.id);
      }
    }
    const label = nameOf(values);
    if (label !== lastLabel) {
      steps.push({ date, label });
      lastLabel = label;
    }
  }
  return steps;
};
