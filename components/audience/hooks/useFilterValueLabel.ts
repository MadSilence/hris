"use client";

import { useTranslations } from "next-intl";
import { isListOperator, personOf, type AudienceField } from "@/components/audience/fieldCatalog";
import { useAudienceFieldOptions } from "@/components/audience/hooks/useAudienceFieldOptions";
import { useUser } from "@/components/hooks/useUser/useUser";
import { useRelativeDateWords } from "@/components/audience/hooks/useRelativeDateWords";
import { useDateFormatter, useDisplayLocale } from "@/lib/date";
import { listInSentence } from "@/lib/listInSentence";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";
import { displayName } from "@/models/user/personName";

const RECORD_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const isMulti = (op: FilterDTO["op"]) => isListOperator(op);

/**
 * What one condition's value says, in words — a chip or a summarised range/list. The value is stored by id; the
 * label is read back the way the value picker lists it, so a renamed option shows its new name.
 * `joining: "or"` words several values as part of a sentence: "Poland or Lithuania".
 */
export const useFilterValueLabel = (
  field: AudienceField | null,
  dto: FieldDTO | null,
  filter: FilterDTO,
  { joining = "comma" }: { joining?: "comma" | "or" } = {},
): string => {
  const t = useTranslations("access");
  const tCommon = useTranslations("common");
  const formatDate = useDateFormatter();
  const locale = useDisplayLocale();
  const relative = useRelativeDateWords();
  const source = field?.valueSource ?? "freeText";
  const { known, isLoading } = useAudienceFieldOptions(source === "boolean" ? "freeText" : source, dto?.options ?? null, dto?.type ?? null);
  const person = useUser(source === "people" ? personOf(filter) : "");

  const label = (v: string): string => {
    if (!v) return "";
    if (source === "boolean") return v === "true" ? tCommon("values.yes") : v === "false" ? tCommon("values.no") : v;
    if (source === "date") return relative(v) ?? formatDate(v, { style: "medium" });
    // An id is never shown: a placeholder while the names load, nothing for a record this reader may not see.
    return known.find((o) => o.id === v)?.label ?? (isLoading ? "…" : RECORD_ID.test(v) ? "" : v);
  };

  if (source === "people") return person.data ? displayName(person.data) : "";
  if (isMulti(filter.op)) {
    const labels = (filter.values ?? []).map(label).filter(Boolean);
    return joining === "or" ? listInSentence(labels, "disjunction", locale) : labels.join(", ");
  }
  if (filter.op === "between") return t("audience.builder.range", { from: label(filter.value ?? ""), to: label(filter.valueTo ?? "") });
  return label(filter.value ?? "");
};
