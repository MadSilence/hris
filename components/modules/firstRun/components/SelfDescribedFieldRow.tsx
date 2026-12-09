"use client";

import { rowLayout } from "@/components/modules/organization/modules/profile/components/PersonalInfoContainer/components/PersonalInfoAttributesRow/rowLayout";
import * as React from "react";
import { useTranslations } from "next-intl";

import { Input } from "@/components/desact/input";
import { DatePicker, dateToISO } from "@/components/ui/DatePicker";
import { PronounsField } from "@/components/ui/PronounsField";
import type { SelfDescribedField } from "./ownFields";

const LABEL_KEYS = {
  "sys:preferred_name": "systemFields.preferredName",
  "sys:pronouns": "systemFields.pronouns",
  "sys:date_of_birth": "systemFields.dateOfBirth",
} as const;

/**
 * One of the system fields a person states about themselves, drawn as the profile's attribute row. The preferred name
 * is text; the pronouns are a code or the person's own words, `""` for not set; the birthday is an ISO date, `""` for not set.
 */
export const SelfDescribedFieldRow: React.FC<{
  field: SelfDescribedField;
  value: unknown;
  onChange: (value: string) => void;
}> = ({ field, value, onChange }) => {
  const tAccess = useTranslations("access");
  const text = typeof value === "string" ? value : "";
  const label = tAccess(LABEL_KEYS[field]);

  return (
    <div className={rowLayout(true)}>
      <div className="text-body text-tertiary">
        <span>{label}</span>
      </div>
      <div className="text-body text-primary">
        {field === "sys:preferred_name" && (
          <Input aria-label={label} value={text} maxLength={100} onChange={(e) => onChange(e.target.value)} />
        )}
        {field === "sys:pronouns" && (
          <PronounsField ariaLabel={label} value={text} onChange={onChange} />
        )}
        {field === "sys:date_of_birth" && (
          // A birthday is never in the future.
          <DatePicker value={text.slice(0, 10)} ariaLabel={label} max={dateToISO(new Date())} onChange={onChange} />
        )}
      </div>
    </div>
  );
};
