"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { Input } from "@/components/desact/input";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { NONE_VALUE } from "@/models/select";
import { PRONOUNS, PRONOUNS_OWN_MAX, formatPronouns, isPronouns } from "@/models/user/pronouns";

const OWN = "__own__";

/**
 * `sys:pronouns` as a person sets them: one of the three, or their own words. `value` is what the API carries —
 * `""` for not set, a code, or the words; picking "Write your own" opens a text field beside the menu.
 */
export const PronounsField: React.FC<{
  value: string;
  onChange: (value: string) => void;
  id?: string;
  ariaLabel?: string;
}> = ({ value, onChange, id, ariaLabel }) => {
  const tCommon = useTranslations("common");
  // Choosing "Write your own" keeps the text field open while it is still empty.
  const [writing, setWriting] = React.useState(() => !!value && !isPronouns(value));
  const own = writing || (!!value && !isPronouns(value));
  const selected = own ? OWN : value || NONE_VALUE;

  return (
    <div className="flex flex-col gap-2">
      <SearchableSelect
        id={id}
        aria-label={ariaLabel}
        options={[
          ...PRONOUNS.map((code) => ({ value: code, label: formatPronouns(tCommon, code) })),
          { value: OWN, label: tCommon("pronouns.writeOwn"), special: true },
          { value: NONE_VALUE, label: tCommon("values.notSet"), special: true },
        ]}
        value={selected}
        onChange={(v) => {
          if (!v) return;
          if (v === OWN) {
            setWriting(true);
            if (isPronouns(value)) onChange("");
            return;
          }
          setWriting(false);
          onChange(v === NONE_VALUE ? "" : v);
        }}
        findLabel={tCommon("pronouns.find")}
        clearable={false}
      />
      {own && (
        <Input
          aria-label={tCommon("pronouns.ownLabel")}
          placeholder={tCommon("pronouns.ownPlaceholder")}
          value={isPronouns(value) ? "" : value}
          maxLength={PRONOUNS_OWN_MAX}
          autoFocus={writing && !value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
};
