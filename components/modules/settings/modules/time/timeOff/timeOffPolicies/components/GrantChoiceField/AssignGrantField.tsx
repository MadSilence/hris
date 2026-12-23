"use client";

import { FC } from "react";
import { useTranslations } from "next-intl";
import { TimeOffPolicyUnit, type TimeOffGrantChoice, type TimeOffLeftoverCarryover } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { useTimeOffAssignmentImpact } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffAssignmentImpact";
import { useDateFormatter } from "@/lib/date";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";
import { GrantChoiceField } from "./GrantChoiceField";

/**
 * What to send: the choice, or for people moved off another policy of the type their share for the time left, because the
 * old days and a whole year's new ones would add up to two years. Null leaves it to the policy.
 */
export const grantToSend = (chosen: TimeOffGrantChoice | null, move: TimeOffLeftoverCarryover | null): TimeOffGrantChoice | null =>
  chosen ?? (move ? "PRORATED" : null);

/**
 * At assigning: what people get for a period already running, with the days each choice comes to. Nothing is drawn when
 * every choice would give the same.
 */
export const AssignGrantField: FC<{
  policyId: string | null;
  userIds: string[];
  effectiveFrom: string;
  /** Null until somebody chooses: the policy's own setting, or the share for people who are moved. */
  value: TimeOffGrantChoice | null;
  /** What becomes of the days left on the policy people are moved off; null when nobody is moved. */
  move: TimeOffLeftoverCarryover | null;
  onChange: (value: TimeOffGrantChoice) => void;
}> = ({ policyId, userIds, effectiveFrom, value, move, onChange }) => {
  const t = useTranslations("timeOff");
  const formatDate = useDateFormatter();
  const { args } = useDayAmount();
  const { data: impact } = useTimeOffAssignmentImpact({ policyId, userIds, effectiveFrom });
  const first = effectiveFrom ? impact?.firstPeriod : null;
  if (!first) return null;

  const amount = (value: number) => t(first.unit === TimeOffPolicyUnit.Hours ? "amount.hours" : "amount.days", args(value));
  const describe = (choice: TimeOffGrantChoice) => {
    if (choice === "NEXT_PERIOD") {
      return first.nextPeriod
        ? t("policies.assignGrant.nextOn", { date: formatDate(first.nextPeriod, { style: "medium" }) })
        : t("policies.assignGrant.next");
    }
    const grant = first.grants.find((g) => g.choice === choice);
    if (!grant) return null;
    return grant.least === grant.most
      ? t("policies.assignGrant.amount", { amount: amount(grant.most) })
      : t("policies.assignGrant.range", { least: amount(grant.least), most: amount(grant.most) });
  };

  return (
    <GrantChoiceField
      label={t("policies.assignGrant.label", { people: first.people })}
      value={grantToSend(value, move) ?? first.policyChoice}
      onChange={onChange}
      describe={describe}
    />
  );
};
