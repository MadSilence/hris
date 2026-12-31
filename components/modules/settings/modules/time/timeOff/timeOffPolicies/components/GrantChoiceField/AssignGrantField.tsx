"use client";

import { FC } from "react";
import { useTranslations } from "next-intl";
import { TimeOffPolicyUnit, type TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { useTimeOffAssignmentImpact } from "@/components/modules/timeOff/data/useTimeOffAssignmentImpact";
import { grantUnchosen } from "@/components/modules/timeOff/lib/grantUnchosen";
import { useDateFormatter } from "@/lib/date";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";
import { GrantChoiceField } from "./GrantChoiceField";

/**
 * At assigning: what people get for a period already running, with the days each choice comes to. Nothing is drawn when
 * every choice would give the same.
 */
export const AssignGrantField: FC<{
  policyId: string | null;
  userIds: string[];
  effectiveFrom: string;
  /** Null until somebody chooses: the policy's own setting, or the share where somebody already has a policy of the type. */
  value: TimeOffGrantChoice | null;
  onChange: (value: TimeOffGrantChoice) => void;
}> = ({ policyId, userIds, effectiveFrom, value, onChange }) => {
  const t = useTranslations("timeOff");
  const formatDate = useDateFormatter();
  const { args } = useDayAmount();
  const { data: impact } = useTimeOffAssignmentImpact({ policyId, userIds, effectiveFrom });
  const first = effectiveFrom ? impact?.firstPeriod : null;
  if (!impact || !first) return null;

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
      value={value ?? grantUnchosen(impact, first.policyChoice)}
      onChange={onChange}
      describe={describe}
    />
  );
};
