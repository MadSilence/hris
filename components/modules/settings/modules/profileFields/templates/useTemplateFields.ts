import { useTranslations } from "next-intl";
import { newField, newOption, newSubField, type DraftField } from "../draft";
import { OPTION_COLORS, type TemplateField } from "./templates";

/** A template's fields in the reader's words, ready to go into the draft. */
export const useTemplateFields = () => {
  const t = useTranslations("settings.profileFields.templates");
  const nameOf = (field: Pick<TemplateField, "name">) => t(`names.${field.name}`);
  const wordsOf = (options: TemplateField["options"]): string[] =>
    !options ? [] : Array.isArray(options) ? options : t(`options.${options}`).split("|").map((word) => word.trim());

  const fieldOf = (field: TemplateField, name = nameOf(field)): DraftField =>
    newField(name, field.type, {
      sensitive: field.sensitive ?? false,
      isUnique: field.unique ?? false,
      currency: field.currency ?? null,
      decScale: field.decScale ?? null,
      unit: field.unit ? t(`units.${field.unit}`) : "",
      options: wordsOf(field.options).map((word, index) => newOption(word, OPTION_COLORS[index % OPTION_COLORS.length])),
      subFields: (field.subFields ?? []).map((one) => ({
        ...newSubField(nameOf(one), one.type),
        required: one.required ?? false,
      })),
    });
  return { nameOf, fieldOf };
};

