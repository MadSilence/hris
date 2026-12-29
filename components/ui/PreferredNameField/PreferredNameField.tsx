"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { Input } from "@/components/desact/input";

/** `sys:preferred_name` as a person sets it. The hint asks for the first name alone: the last name is added wherever it shows. */
export const PreferredNameField: React.FC<{
  value: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
}> = ({ value, onChange, ariaLabel }) => {
  const t = useTranslations("common");
  const hintId = React.useId();
  return (
    <div>
      <Input aria-label={ariaLabel} aria-describedby={hintId} value={value} maxLength={100} onChange={(e) => onChange(e.target.value)} />
      <p id={hintId} className="mt-1.5 text-hint text-tertiary">{t("preferredName.hint")}</p>
    </div>
  );
};
