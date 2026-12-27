import { useTranslations } from "next-intl";
import { useDateFormatter, useDisplayLanguage, useDisplayLocale } from "@/lib/date";
import { AttributeType } from "@/models/attribute/AttributeType";
import {
  isEmptyValue,
  optionValueLabel,
  parseCheckboxValue,
  parseDocumentValue,
  parsePersonValue,
} from "@/models/attribute/attributeValue";
import { formatAttributeNumber } from "@/models/attribute/formatAttributeNumber";
import { catalogLabel, isManagedCatalogType } from "@/models/attribute/managedCatalogs";
import { objectValueSummary } from "@/models/attribute/objectValueSummary";
import type { FieldDTO } from "@/models/user/fields";
import { formatAttributeDay } from "./attributeDay";

/** What a definition says about how its value reads. */
export type AttributeFormat = Partial<Pick<FieldDTO, "decScale" | "unit" | "dateHideYear" | "objectFields">>;

const plain = (value: unknown): string => {
  if (Array.isArray(value)) return value.map(String).join(", ");
  return typeof value === "object" ? JSON.stringify(value) : String(value);
};

/** An attribute's value as one line of words, by its type; null when it holds nothing. */
export const useAttributeText = () => {
  const tCommon = useTranslations("common");
  const language = useDisplayLanguage();
  const locale = useDisplayLocale();
  const formatDate = useDateFormatter();

  return (type: string, value: unknown, format?: AttributeFormat): string | null => {
    if (isEmptyValue(value)) return null;
    if (isManagedCatalogType(type as AttributeType)) return catalogLabel(type as AttributeType, plain(value), language);
    switch (type) {
      case AttributeType.PERSON:
        return parsePersonValue(value)?.name ?? plain(value);
      case AttributeType.DOCUMENT:
        return parseDocumentValue(value)?.name ?? null;
      case AttributeType.SELECT:
        return optionValueLabel(value);
      case AttributeType.MULTI_SELECT:
        return (Array.isArray(value) ? value : [value]).map(optionValueLabel).filter(Boolean).join(", ") || null;
      case AttributeType.CHECKBOX:
        return parseCheckboxValue(value) ? tCommon("values.yes") : tCommon("values.no");
      case AttributeType.DATE:
        return formatAttributeDay(value, !!format?.dateHideYear, formatDate);
      case AttributeType.NUMBER: {
        const n = Number(value);
        if (!Number.isFinite(n)) return plain(value);
        return [formatAttributeNumber(n, format?.decScale, locale), format?.unit].filter(Boolean).join(" ");
      }
      case AttributeType.MONEY:
      case AttributeType.ADDRESS:
      case AttributeType.OBJECT:
        return objectValueSummary(tCommon, type, value, format?.objectFields, locale, formatDate) || null;
      default:
        return plain(value);
    }
  };
};
