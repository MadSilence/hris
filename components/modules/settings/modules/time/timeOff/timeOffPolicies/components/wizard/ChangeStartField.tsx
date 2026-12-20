"use client";

import { FC, useId } from "react";
import { useTranslations } from "next-intl";
import { DatePicker } from "@/components/ui/DatePicker";
import { Label } from "@/components/desact/label";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import { dateToISO } from "@/lib/date";

const tomorrow = () => {
  const day = new Date();
  day.setDate(day.getDate() + 1);
  return dateToISO(day);
};

/** When an edited policy takes effect: null is at once, "" is on a day not picked yet. */
export const ChangeStartField: FC<{ value: string | null; onChange: (value: string | null) => void }> = ({ value, onChange }) => {
  const t = useTranslations("timeOff");
  const id = useId();
  return (
    <div className="mt-6 space-y-2">
      <p id={`${id}-label`} className="text-body font-medium text-primary">{t("policyWizard.startsOn.label")}</p>
      <RadioGroup
        value={value === null ? "now" : "later"}
        onValueChange={(v) => onChange(v === "now" ? null : value ?? "")}
        aria-labelledby={`${id}-label`}
      >
        <div className="flex items-center gap-2">
          <RadioGroupItem id={`${id}-now`} value="now" />
          <Label htmlFor={`${id}-now`} className="font-normal">{t("policyWizard.startsOn.now")}</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem id={`${id}-later`} value="later" />
          <Label htmlFor={`${id}-later`} className="font-normal">{t("policyWizard.startsOn.later")}</Label>
        </div>
      </RadioGroup>
      {value !== null ? (
        <div className="space-y-1 pl-6">
          <DatePicker
            value={value}
            onChange={onChange}
            min={tomorrow()}
            clearable={false}
            ariaLabel={t("policyWizard.startsOn.date")}
            className="max-w-56"
          />
          <p className="text-hint text-tertiary">{t("policyWizard.startsOn.hint")}</p>
        </div>
      ) : null}
    </div>
  );
};
