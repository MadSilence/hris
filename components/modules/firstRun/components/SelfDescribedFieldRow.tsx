"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { Input } from "@/components/desact/input";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { NONE_VALUE } from "@/models/select";
import { PRONOUNS, formatPronouns } from "@/models/user/pronouns";
import type { SelfDescribedField } from "./ownFields";

/**
 * One of the two system fields a person states about themselves (P6, 2026-12-03) on the welcome's W3 and on *Finish
 * your profile*, drawn as the profile's attribute row is: the label on the left, the editor on the right. The preferred
 * name is text; the pronouns are she/her, he/him, they/them or not set. The value is the wire's: text, or a code with
 * `""` for not set.
 */
export const SelfDescribedFieldRow: React.FC<{
  field: SelfDescribedField;
  value: unknown;
  onChange: (value: string) => void;
}> = ({ field, value, onChange }) => {
  const tAccess = useTranslations("access");
  const tCommon = useTranslations("common");
  const text = typeof value === "string" ? value : "";
  const label = field === "sys:preferred_name" ? tAccess("systemFields.preferredName") : tAccess("systemFields.pronouns");

  return (
    <div className="grid grid-cols-[minmax(14rem,18rem)_1fr] gap-5 py-4">
      <div className="text-body text-tertiary">
        <span>{label}</span>
      </div>
      <div className="text-body text-primary">
        {field === "sys:preferred_name" ? (
          <Input aria-label={label} value={text} maxLength={100} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <SearchableSelect
            options={[
              { value: NONE_VALUE, label: tCommon("values.notSet") },
              ...PRONOUNS.map((code) => ({ value: code, label: formatPronouns(tCommon, code) })),
            ]}
            value={text || NONE_VALUE}
            onChange={(v) => onChange(!v || v === NONE_VALUE ? "" : v)}
            placeholder={tCommon("actions.select")}
            clearable={false}
          />
        )}
      </div>
    </div>
  );
};
