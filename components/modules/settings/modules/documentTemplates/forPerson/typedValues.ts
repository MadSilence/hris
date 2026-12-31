import { formatLongDate, type DateStyle } from "@/lib/date";
import type { TemplateField, TypedValues } from "@/models/documentTemplates";

export type TypedValue = TypedValues[string];

export const canBeTyped = (field: Pick<TemplateField, "fill">) => field.fill === "SAVES" || field.fill === "ASKS";

export const isBlank = (value: unknown) =>
  value === undefined || value === null || (Array.isArray(value) ? value.length === 0 : typeof value === "string" && value.trim() === "");

/** A code the document prints as a name; anything unknown stays as typed. */
const named = (code: string, type: "region" | "language", locale: string | undefined) => {
  try {
    return new Intl.DisplayNames(locale, { type }).of(code) ?? code;
  } catch {
    return code;
  }
};

/** A typed value as the page shows it until the document is made. */
export const typedText = (field: TemplateField, value: TypedValue, words: { locale?: string; language: string; dateStyle: DateStyle }): string => {
  const optionName = (id: string) => field.options.find((o) => o.id === id)?.name ?? id;
  if (Array.isArray(value)) return value.map(optionName).join(", ");
  if (field.type === "DATE") return formatLongDate(value, { language: words.language, dateStyle: words.dateStyle });
  if (field.type === "COUNTRY") return named(value, "region", words.locale);
  if (field.type === "LANGUAGE") return named(value, "language", words.locale);
  return field.options.length > 0 ? optionName(value) : value;
};
