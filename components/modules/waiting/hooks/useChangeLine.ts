"use client";

import { useTranslations } from "next-intl";
import { useAttributeText } from "@/components/modules/attributeField/reading";
import { useDisplayLocale } from "@/lib/date";
import type { ProfileChangeCard } from "@/models/profileChanges";
import { formatGender } from "@/models/user/gender";

/** What a colleague asks to change, on one line: a number is named by its ending alone. */
export const useChangeLine = () => {
  const t = useTranslations("home");
  const tCommon = useTranslations("common");
  const textOf = useAttributeText();
  const locale = useDisplayLocale();
  return ({ fields }: ProfileChangeCard) => new Intl.ListFormat(locale, { type: "unit" }).format(fields.map((f) => {
    if (f.empties) return t("waitingOnYou.profileChange.removed", { field: f.label });
    if (f.ending) return t("waitingOnYou.profileChange.ending", { field: f.label, ending: f.ending });
    const text = f.type === "SELECT" && typeof f.value === "string" ? formatGender(tCommon, f.value) : textOf(f.type, f.value);
    return t("waitingOnYou.profileChange.value", { field: f.label, value: text ?? "" });
  }));
};
