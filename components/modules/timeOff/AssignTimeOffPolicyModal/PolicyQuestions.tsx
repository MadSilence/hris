"use client";

import { useId, type FC } from "react";
import { useTranslations } from "next-intl";
import { TimeOffPolicyUnit, type TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { InlineAlert } from "@/components/desact/alert";
import { FieldError } from "@/components/desact/field-error";
import { grantUnchosen } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/components/GrantChoiceField";
import { useTimeOffAssignmentImpact } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffAssignmentImpact";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { formatShortDate, useDisplayLanguage } from "@/lib/date";
import type { TimeOffPolicy } from "@/models/timeOff";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";

/** What one ticked policy asks: what it gives for a period already running, and what becomes of one of the same kind. */
export const PolicyQuestions: FC<{
  policy: TimeOffPolicy;
  userIds: string[];
  /** Null for the reader themself. */
  firstName: string | null;
  effectiveFrom: string;
  answers: { grant: TimeOffGrantChoice | null; switchPolicy: boolean | null };
  onAnswer: (next: { grant?: TimeOffGrantChoice; switchPolicy?: boolean }) => void;
  tried: boolean;
  disabled: boolean;
}> = ({ policy, userIds, firstName, effectiveFrom, answers, onAnswer, tried, disabled }) => {
  const t = useTranslations("calendar.assign");
  const tAmount = useTranslations("timeOff.amount");
  const tSwitch = useTranslations("timeOff.policies.switchPolicy");
  const language = useDisplayLanguage();
  const { args } = useDayAmount();
  const id = useId();
  const { data: impact } = useTimeOffAssignmentImpact({ policyId: policy.id, userIds, effectiveFrom });
  if (!impact) return null;

  const { firstPeriod: first, sameType: same } = impact;
  const noHireDate = impact.withoutHireDate.length > 0;
  const noApprover = !noHireDate && impact.withoutApprover.length > 0;
  const own = firstName === null ? "yes" : "no";
  const name = firstName ?? "";

  const amountOf = (choice: TimeOffGrantChoice) => {
    const grant = first?.grants.find((one) => one.choice === choice);
    return grant ? tAmount(first?.unit === TimeOffPolicyUnit.Hours ? "hours" : "days", args(grant.most)) : null;
  };
  const share = amountOf("PRORATED");
  const whole = amountOf("WHOLE_PERIOD");

  return (
    <>
      {same ? (
        <div className="flex flex-col items-start gap-2">
          <p id={`${id}-same`} className="text-label font-normal text-secondary">
            {own === "yes" ? tSwitch("titleOwn", { policy: same.policies.join(", ") }) : tSwitch("title", { name, policy: same.policies.join(", ") })}
          </p>
          <SegmentedControl
            fill={false}
            disabled={disabled}
            aria-labelledby={`${id}-same`}
            value={answers.switchPolicy === null ? null : answers.switchPolicy ? "switch" : "keep"}
            onChange={(next) => onAnswer({ switchPolicy: next === "switch" })}
            options={[
              { value: "switch", label: tSwitch("switch") },
              { value: "keep", label: tSwitch("keep") },
            ]}
          />
          <FieldError className="mt-0">{tried && answers.switchPolicy === null ? t("chooseOne") : null}</FieldError>
        </div>
      ) : null}
      {first ? (
        <div className="flex max-w-full flex-col items-start gap-2 overflow-x-auto">
          <p id={`${id}-running`} className="text-label font-normal text-secondary">
            {t("running", { period: policy.period === "YEAR" ? "year" : "other", own, name })}
          </p>
          <SegmentedControl
            fill={false}
            disabled={disabled}
            aria-labelledby={`${id}-running`}
            value={answers.grant ?? grantUnchosen(impact, first.policyChoice)}
            onChange={(grant) => onAnswer({ grant })}
            options={[
              ...(share ? [{ value: "PRORATED" as const, label: t("share", { amount: share }) }] : []),
              ...(whole ? [{ value: "WHOLE_PERIOD" as const, label: t("whole", { amount: whole }) }] : []),
              {
                value: "NEXT_PERIOD" as const,
                label: first.nextPeriod ? t("nothingUntil", { date: formatShortDate(first.nextPeriod, { language }) }) : t("nothingYet"),
              },
            ]}
          />
        </div>
      ) : null}
      {noHireDate ? <InlineAlert tone="declined">{t("noHireDate")}</InlineAlert> : null}
      {noApprover ? <InlineAlert tone="pending">{t("noApprover")}</InlineAlert> : null}
    </>
  );
};
