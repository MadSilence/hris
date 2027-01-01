"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { buildAudienceFields, isListOperator, isNegativeOperator, isValuelessOperator, personOf } from "@/components/audience/fieldCatalog";
import { useAudienceFieldOptions } from "@/components/audience/hooks/useAudienceFieldOptions";
import { useRelativeDateWords } from "@/components/audience/hooks/useRelativeDateWords";
import { useUser } from "@/components/hooks/useUser/useUser";
import { useUserFields } from "@/components/hooks/useUserFields";
import { useDateFormatter, useDisplayLocale } from "@/lib/date";
import { inSentence } from "@/lib/inSentence";
import { listInSentence, listInSentenceParts } from "@/lib/listInSentence";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";
import { displayName } from "@/models/user/personName";
import type { EditorSettings } from "./editorModel";

/** Values named before "… or 4 more". */
const VALUES_NAMED = 3;

const PLURAL_FIELDS = new Set(["sys:pronouns"]);

/** Fields whose own label does not read after "whose". */
const SENTENCE_NAMES = {
  "sys:role": "role",
  "sys:policy": "policy",
  "sys:created_at": "createdAt",
  "sys:updated_at": "updatedAt",
} as const;

const useFieldInSentence = (dto: FieldDTO | null, id: string): string => {
  const t = useTranslations("reportEditor");
  const locale = useDisplayLocale();
  // A built-in field is never deleted; whether a company's own one was, the reader is not told.
  if (!dto) return t(id.startsWith("attr:") ? "sentence.goneField" : "sentence.unseenField");
  const own = (SENTENCE_NAMES as Record<string, (typeof SENTENCE_NAMES)[keyof typeof SENTENCE_NAMES]>)[dto.id];
  if (own) return t(`sentence.fieldNames.${own}`);
  const label = dto.label ?? dto.key;
  return dto.isSystem ? inSentence(label, locale) : label;
};

/** One value's name. An id never shows: what has no name says why. */
const useValueInSentence = (dto: FieldDTO | null, filter: FilterDTO): ((value: string) => string) => {
  const t = useTranslations("reportEditor");
  const tCommon = useTranslations("common");
  const formatDate = useDateFormatter();
  const relative = useRelativeDateWords();
  const source = React.useMemo(() => (dto ? buildAudienceFields([dto])[0]?.valueSource : undefined) ?? "freeText", [dto]);
  const options = useAudienceFieldOptions(source === "boolean" ? "freeText" : source, dto?.options ?? null, dto?.type ?? null);
  const person = useUser(source === "people" ? personOf(filter) : "");

  return (value) => {
    if (!dto) return t("sentence.unseenValue");
    if (source === "boolean") return value === "true" ? tCommon("values.yes") : tCommon("values.no");
    if (source === "date") return relative(value) ?? formatDate(value, { style: "medium" });
    if (source === "people") {
      if (person.isLoading) return "…";
      return (person.data && displayName(person.data)) || t("sentence.aPerson");
    }
    if (source === "freeText" || source === "number") return value;
    const known = options.known.find((o) => o.id === value)?.label;
    if (known) return known;
    if (options.isLoading) return "…";
    // A catalogue keeps its values as text, readable as they are.
    if (source === "catalog") return value;
    return options.isRead ? t("sentence.deletedValue") : t("sentence.unseenValue");
  };
};

const ConditionInSentence: React.FC<{ filter: FilterDTO; dto: FieldDTO | null }> = ({ filter, dto }) => {
  const t = useTranslations("reportEditor");
  const locale = useDisplayLocale();
  const field = useFieldInSentence(dto, filter.field);
  const nameOf = useValueInSentence(dto, filter);

  const valuesOf = (): string => {
    if (isValuelessOperator(filter.op)) return "";
    if (!isListOperator(filter.op)) return nameOf(filter.value ?? "");
    // Several deleted values read as one.
    const names = [...new Set((filter.values ?? []).map(nameOf))];
    // "1 more" would take the place of the name itself.
    const shown = names.length > VALUES_NAMED + 1 ? names.slice(0, VALUES_NAMED) : names;
    const rest = names.length - shown.length;
    return listInSentence(rest > 0 ? [...shown, t("sentence.moreValues", { count: rest })] : shown, "disjunction", locale);
  };

  return (
    <>
      {t(`sentence.condition.${filter.op}`, {
        field,
        form: dto && PLURAL_FIELDS.has(dto.id) ? "many" : "one",
        value: valuesOf(),
        to: filter.op === "between" ? nameOf(filter.valueTo ?? "") : "",
        empty: isNegativeOperator(filter.op) && filter.includeEmpty ? "yes" : "no",
      })}
    </>
  );
};

/** Who the report is about: "everyone", or "people whose department is Sales and office is Vilnius". */
export const PeopleInSentence: React.FC<{ people: EditorSettings["people"] }> = ({ people }) => {
  const t = useTranslations("reportEditor");
  const locale = useDisplayLocale();
  const fields = useUserFields();
  const { filters } = people;

  if (!people.some || filters.length === 0) return <>{t("sentence.everyone")}</>;
  // Without the field list every field would read as deleted.
  if (!fields.data) return <>{t("sentence.somePeople")}</>;
  const known = fields.data;

  const conditions = () =>
    listInSentenceParts(filters.map((_, i) => String(i)), "conjunction", locale).map((part, i) => {
      if (part.type === "literal") return <React.Fragment key={i}>{part.value}</React.Fragment>;
      const filter = filters[Number(part.value)];
      return <ConditionInSentence key={i} filter={filter} dto={known.find((f) => f.id === filter.field) ?? null} />;
    });
  return <>{t.rich("sentence.peopleWhose", { conditions })}</>;
};
