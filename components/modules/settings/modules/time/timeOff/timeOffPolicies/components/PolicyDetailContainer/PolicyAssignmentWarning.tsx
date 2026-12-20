"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { useTimeOffAssignmentImpact } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffAssignmentImpact/useTimeOffAssignmentImpact";

type Props = {
  policyId: string;
  userIds: string[];
  effectiveFrom?: string;
};

const NAMES_SHOWN = 5;

const names = (
  people: { firstName?: string | null; lastName?: string | null }[],
  t: ReturnType<typeof useTranslations<"timeOff">>,
): string => {
  const shown = people
    .slice(0, NAMES_SHOWN)
    .map((p) => `${p.firstName ?? ""} ${p.lastName ?? ""}`.trim())
    .filter(Boolean);
  const rest = people.length - shown.length;
  return rest > 0 ? t("policies.assignmentWarning.namesMore", { names: shown.join(", "), rest }) : shown.join(", ");
};

/**
 * Before a policy is assigned by hand: who it cannot work for (an approval chain that resolves to nobody).
 * Submission refuses such requests too; this warns the administrator before the employee finds out.
 */
export const PolicyAssignmentWarning: React.FC<Props> = ({ policyId, userIds, effectiveFrom }) => {
  const t = useTranslations("timeOff");
  const { data: impact } = useTimeOffAssignmentImpact({ policyId, userIds, effectiveFrom });
  if (!impact) return null;

  const noApprover = impact.withoutApprover;
  const noHireDate = impact.withoutHireDate;
  if (noApprover.length === 0 && noHireDate.length === 0) return null;

  return (
    <div className="flex items-start gap-2 rounded-control bg-status-pending-bg px-4 py-3 text-body text-status-pending-text">
      <Icon icon={Alert02Icon} size="sm" className="mt-0.5 flex-none" />
      <div className="space-y-1">
        {noApprover.length > 0 ? (
          <p className="m-0">
            {t("policies.assignmentWarning.noApprover", {
              count: noApprover.length,
              selected: impact.selected,
              names: names(noApprover, t),
            })}
          </p>
        ) : null}
        {noHireDate.length > 0 ? (
          <p className="m-0">
            {t("policies.assignmentWarning.noHireDate", {
              count: noHireDate.length,
              selected: impact.selected,
              names: names(noHireDate, t),
            })}
          </p>
        ) : null}
      </div>
    </div>
  );
};
