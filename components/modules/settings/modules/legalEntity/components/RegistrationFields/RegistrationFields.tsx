"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/desact/input";
import { SettingsField } from "@/components/modules/settings/shared/SettingsSheet";
import { DatePicker } from "@/components/ui/DatePicker";

export type RegistrationValues = { registrationNumber: string; taxId: string; registeredOn: string };

/** How a legal entity is known to the state; asked the same way when it is added and on its page. */
export const RegistrationFields: React.FC<{
  value: RegistrationValues;
  onChange: (part: Partial<RegistrationValues>) => void;
  errors: Record<string, string>;
  disabled?: boolean;
}> = ({ value, onChange, errors, disabled }) => {
  const t = useTranslations("structure.legalEntities");
  const id = React.useId();
  const dateId = `${id}-registeredOn`;
  const text = (part: "registrationNumber" | "taxId") => (
    <SettingsField label={t(part)} htmlFor={`${id}-${part}`} error={errors[part]}>
      <Input
        id={`${id}-${part}`}
        value={value[part]}
        maxLength={120}
        onChange={(event) => onChange({ [part]: event.target.value })}
        aria-invalid={Boolean(errors[part]) || undefined}
        disabled={disabled}
      />
    </SettingsField>
  );
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {text("registrationNumber")}
        {text("taxId")}
      </div>
      <SettingsField label={t("registeredOn")} htmlFor={dateId} error={errors.registeredOn}>
        <DatePicker
          id={dateId}
          value={value.registeredOn}
          onChange={(registeredOn) => onChange({ registeredOn })}
          placeholder={t("pickDate")}
          invalid={Boolean(errors.registeredOn)}
          disabled={disabled}
        />
      </SettingsField>
    </>
  );
};
