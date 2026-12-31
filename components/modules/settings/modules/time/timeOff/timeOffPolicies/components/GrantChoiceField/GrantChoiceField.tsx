"use client";

import { FC, useId } from "react";
import { useTranslations } from "next-intl";
import { Label } from "@/components/desact/label";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import type { TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto";

const CHOICES: TimeOffGrantChoice[] = ["PRORATED", "WHOLE_PERIOD", "NEXT_PERIOD"];

/** What people get for a period that is already running. */
export const GrantChoiceField: FC<{
  label: string;
  hint?: string;
  /** Null draws nothing chosen. */
  value: TimeOffGrantChoice | null;
  onChange: (value: TimeOffGrantChoice) => void;
  /** What a choice comes to, written under it. */
  describe?: (choice: TimeOffGrantChoice) => string | null;
}> = ({ label, hint, value, onChange, describe }) => {
  const t = useTranslations("timeOff");
  const id = useId();
  return (
    <div className="space-y-2">
      <p id={`${id}-label`} className="text-body font-medium text-primary">{label}</p>
      {hint ? <p className="text-hint text-tertiary">{hint}</p> : null}
      <RadioGroup value={value ?? ""} onValueChange={(v) => onChange(v as TimeOffGrantChoice)} aria-labelledby={`${id}-label`}>
        {CHOICES.map((choice) => {
          const itemId = `${id}-${choice}`;
          return (
            <div key={choice} className="flex items-start gap-2">
              <RadioGroupItem id={itemId} value={choice} aria-describedby={describe ? `${itemId}-hint` : undefined} />
              <span className="flex flex-col gap-0.5">
                <Label htmlFor={itemId} className="font-normal">{t(`policyWizard.grantChoice.${choice}`)}</Label>
                {describe ? <span id={`${itemId}-hint`} className="text-hint text-tertiary">{describe(choice)}</span> : null}
              </span>
            </div>
          );
        })}
      </RadioGroup>
    </div>
  );
};
