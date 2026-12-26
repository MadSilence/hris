import type { useTranslations } from "next-intl";
import { displayLocale, formatDisplayDate, type DateFormatter } from "@/lib/date";
import { AttributeType } from "@/models/attribute/AttributeType";
import { catalogLabel, isManagedCatalogType } from "@/models/attribute/managedCatalogs";
import { getObjectSchema, type ObjectRecord } from "@/models/attribute/objectFields";

function records(value: unknown): ObjectRecord[] {
  if (Array.isArray(value)) return value.filter((r): r is ObjectRecord => !!r && typeof r === "object");
  if (value && typeof value === "object") return [value as ObjectRecord];
  return [];
}

function text(v: unknown): string {
  if (v == null) return "";
  return String(v).trim();
}

function formatMoney(record: ObjectRecord, locale?: string): string {
  const amount = text(record.amount);
  const currency = text(record.currency).toUpperCase();
  if (!amount) return "";
  const n = Number(amount);
  if (Number.isNaN(n)) return currency ? `${amount} ${currency}` : amount;
  if (/^[A-Z]{3}$/.test(currency)) {
    try {
      return new Intl.NumberFormat(locale ?? displayLocale(), { style: "currency", currency }).format(n);
    } catch {
      // An unknown ISO code: fall through to the plain form rather than lose the value.
    }
  }
  const formatted = new Intl.NumberFormat(locale ?? displayLocale()).format(n);
  return currency ? `${formatted} ${currency}` : formatted;
}

/** An address as it is written on an envelope: the street, then the postcode and the city, then the country. */
export function addressLines(record: ObjectRecord, locale?: string): string[] {
  const part = (key: string) => text(record[key]);
  return [
    [part("line1"), part("line2")].filter(Boolean).join(", "),
    [part("postalCode"), part("city"), part("region")].filter(Boolean).join(" "),
    part("country") && catalogLabel(AttributeType.COUNTRY, part("country"), locale),
  ].filter(Boolean);
}

/**
 * One line for a MONEY, ADDRESS or OBJECT value, for a table cell or a file. MONEY reads "€48,000.00"; ADDRESS its
 * lines as the profile has them; OBJECT shows its one record's values, or "N entries" for several. `locale` is the page's
 * (`useDisplayLocale()`).
 */
export function objectValueSummary(
  t: ReturnType<typeof useTranslations<"common">>,
  type: AttributeType | string,
  value: unknown,
  objectFieldsJson?: string | null,
  locale?: string,
  formatDate: DateFormatter = formatDisplayDate,
): string {
  const rows = records(value);
  if (rows.length === 0) return "";

  if (type === AttributeType.MONEY) return formatMoney(rows[0], locale);
  if (type === AttributeType.ADDRESS) return addressLines(rows[0], locale).join(", ");

  const schema = getObjectSchema(type as AttributeType, objectFieldsJson);
  const keys = schema.length > 0 ? schema.map((f) => f.key) : Object.keys(rows[0]);
  const part = (key: string, raw: unknown): string => {
    const value = text(raw);
    const field = schema.find((one) => one.key === key);
    if (!value || !field) return value;
    if (isManagedCatalogType(field.type)) return catalogLabel(field.type, value, locale);
    if (field.type === AttributeType.DATE) return formatDate(value, { style: "medium" });
    // "No" on its own says nothing about which question it answers, so a line names only what is so.
    if (field.type === AttributeType.CHECKBOX) return value === "true" ? field.label : "";
    return value;
  };
  if (rows.length > 1) return t("values.entries", { count: rows.length });
  return keys.map((k) => part(k, rows[0][k])).filter(Boolean).join(", ");
}
