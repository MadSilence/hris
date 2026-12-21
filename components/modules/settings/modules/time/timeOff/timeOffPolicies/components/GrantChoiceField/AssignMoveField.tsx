"use client";

import { FC, useId } from "react";
import { useTranslations } from "next-intl";
import { Label } from "@/components/desact/label";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import type { TimeOffLeftoverCarryover } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { useTimeOffAssignmentImpact } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffAssignmentImpact";

const LEFTOVERS: TimeOffLeftoverCarryover[] = ["NEW_POLICY", "OLD_POLICY", "NOT_COUNTED"];

/**
 * At assigning, for people who already have a policy of this type: keep both, or move them, and then what becomes of
 * the days they leave there. Nothing is drawn when nobody has one.
 */
export const AssignMoveField: FC<{
  policyId: string | null;
  userIds: string[];
  effectiveFrom: string;
  /** Null keeps both policies. */
  value: TimeOffLeftoverCarryover | null;
  onChange: (value: TimeOffLeftoverCarryover | null) => void;
}> = ({ policyId, userIds, effectiveFrom, value, onChange }) => {
  const t = useTranslations("timeOff");
  const id = useId();
  const { data: impact } = useTimeOffAssignmentImpact({ policyId, userIds, effectiveFrom });
  const same = impact?.sameType;
  if (!same) return null;

  const option = (key: string, label: string, hint?: string) => {
    const itemId = `${id}-${key}`;
    return (
      <div key={key} className="flex items-start gap-2">
        <RadioGroupItem id={itemId} value={key} aria-describedby={hint ? `${itemId}-hint` : undefined} />
        <span className="flex flex-col gap-0.5">
          <Label htmlFor={itemId} className="font-normal">{label}</Label>
          {hint ? <span id={`${itemId}-hint`} className="text-hint text-tertiary">{hint}</span> : null}
        </span>
      </div>
    );
  };

  return (
    <div className="space-y-4" data-test="assign-move">
      <div className="space-y-2">
        <p id={`${id}-label`} className="text-body font-medium text-primary">
          {userIds.length === 1
            ? t("policies.assignMove.labelOne", { policies: same.policies.join(", ") })
            : t("policies.assignMove.label", { people: same.people, policies: same.policies.join(", ") })}
        </p>
        <RadioGroup
          value={value ? "MOVE" : "BESIDE"}
          onValueChange={(v) => onChange(v === "MOVE" ? "NEW_POLICY" : null)}
          aria-labelledby={`${id}-label`}
        >
          {option("BESIDE", t("policies.assignMove.beside"), t("policies.assignMove.besideHint"))}
          {option("MOVE", t("policies.assignMove.move"), t("policies.assignMove.moveHint"))}
        </RadioGroup>
      </div>
      {value ? (
        <div className="space-y-2">
          <p id={`${id}-left`} className="text-body font-medium text-primary">{t("policies.assignMove.leftover")}</p>
          <RadioGroup
            value={value}
            onValueChange={(v) => onChange(v as TimeOffLeftoverCarryover)}
            aria-labelledby={`${id}-left`}
          >
            {LEFTOVERS.map((choice) => option(choice, t(`policies.assignMove.leftovers.${choice}`)))}
          </RadioGroup>
        </div>
      ) : null}
    </div>
  );
};
