"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { NONE_VALUE } from "@/models/select";
import { PRONOUNS, formatPronouns } from "@/models/user/pronouns";

/** `sys:pronouns` as a person sets them. `value` is what the API carries: a code, or `""` for not set. */
export const PronounsField: React.FC<{
  value: string;
  onChange: (value: string) => void;
  id?: string;
  ariaLabel?: string;
}> = ({ value, onChange, id, ariaLabel }) => {
  const tCommon = useTranslations("common");
  return (
    <SearchableSelect
      id={id}
      aria-label={ariaLabel}
      options={[
        ...PRONOUNS.map((code) => ({ value: code, label: formatPronouns(tCommon, code) })),
        { value: NONE_VALUE, label: tCommon("values.notSet"), special: true },
      ]}
      value={value || NONE_VALUE}
      onChange={(v) => v && onChange(v === NONE_VALUE ? "" : v)}
      findLabel={tCommon("pronouns.find")}
      clearable={false}
    />
  );
};
