"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, Globe02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { useCitySuggestions } from "../../hooks";
import type { BasedInDraft } from "../../lib";
import { SuggestField, type SuggestRow } from "./SuggestField";

/**
 * Based in: type a city, pick it from the list with its country; "Nomad" is always the last row. What is typed and not
 * picked goes back to the value on leaving; an emptied field clears it.
 */
export const CityPicker: React.FC<{ id?: string; value: BasedInDraft; onChange: (value: BasedInDraft) => void }> = ({
  id,
  value,
  onChange,
}) => {
  const t = useTranslations("publicProfile");
  const label = value.kind === "CITY" ? value.city : value.kind === "NOMAD" ? t("time.nomad") : "";
  const [text, setText] = React.useState(label);
  const [typing, setTyping] = React.useState(false);
  const cities = useCitySuggestions(text, typing);

  React.useEffect(() => {
    if (!typing) setText(label);
  }, [label, typing]);

  const rows: SuggestRow[] = typing
    ? (cities.data ?? []).map((city) => ({
        key: city.id,
        label: city.name,
        hint: city.country,
        onPick: () => {
          setTyping(false);
          onChange({ kind: "CITY", cityId: city.id, city: city.name, country: city.country, timeZone: city.timeZone });
        },
      }))
    : [];
  const nomad: SuggestRow = {
    key: "nomad",
    label: t("time.nomad"),
    hint: t("time.noFixedPlace"),
    icon: Globe02Icon,
    onPick: () => {
      setTyping(false);
      onChange({ kind: "NOMAD" });
    },
  };

  return (
    <SuggestField
      id={id}
      value={text}
      onValueChange={(next) => {
        setTyping(true);
        setText(next);
      }}
      rows={rows}
      last={[nomad]}
      openWhenEmpty
      placeholder={t("edit.basedInPlaceholder")}
      onBlur={() => {
        if (typing && !text.trim()) onChange({ kind: "NONE" });
        setTyping(false);
      }}
      trailing={<Icon icon={ArrowDown01Icon} size="sm" className="pointer-events-none text-tertiary" />}
    />
  );
};
