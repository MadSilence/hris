import type { useTranslations } from "next-intl";
import type { Attribute } from "@/models/attribute/Attribute";
import { AttributeType } from "@/models/attribute/AttributeType";
import { isEmptyValue, parseDocumentValue, parsePersonValue } from "@/models/attribute/attributeValue";
import { getObjectSchema, isObjectLike, type ObjectRecord } from "@/models/attribute/objectFields";

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const URL_RE = /^https?:\/\/\S+$/i;

const isBlankPart = (part: unknown): boolean => part == null || String(part).trim() === "";

/** A record that says nothing: every part blank, or an amount of money with only its currency picked. */
const isBlankRecord = (type: AttributeType, record: ObjectRecord): boolean =>
  type === AttributeType.MONEY ? isBlankPart(record.amount) : Object.values(record).every(isBlankPart);

/** The value as it is saved: records with nothing in them are left out. */
export function valueToSave(attribute: Attribute, raw: unknown): unknown {
  if (attribute.type === AttributeType.PERSON) return parsePersonValue(raw)?.id ?? raw ?? null;
  if (attribute.type === AttributeType.DOCUMENT) return parseDocumentValue(raw)?.id ?? raw ?? null;
  if (!isObjectLike(attribute.type) || !Array.isArray(raw)) return raw ?? null;
  return (raw as ObjectRecord[]).filter((record) => !isBlankRecord(attribute.type, record));
}

/** Empty as a reader sees it: a record whose every part is blank holds nothing either. */
export const isAttributeEmpty = (attribute: Attribute, raw: unknown): boolean => isEmptyValue(valueToSave(attribute, raw));

/** Built-in counts: fewer than none makes no sense, and the server refuses it. */
const NEVER_NEGATIVE: ReadonlySet<string> = new Set(["NOTICE_PERIOD", "YEARS_OF_EXPERIENCE"]);

type OrgTranslator = ReturnType<typeof useTranslations<"organization">>;

/**
 * What is wrong with a value that is about to be written. Asked only of a value that changed: one stored under older
 * rules must not hold up the rest of the profile.
 *
 * @param stored what is saved now: as many records may stay without a required part as were saved without it, since a
 *               part can be made required after they were written
 */
export function writtenValueError(t: OrgTranslator, attribute: Attribute, raw: unknown, stored?: unknown): string | null {
  if (attribute.type === AttributeType.NUMBER && !isEmptyValue(raw) && Number.isFinite(Number(raw))) {
    const decimals = String(raw).trim().split(".")[1]?.length ?? 0;
    if (attribute.decScale == null) return decimals > 0 ? t("profile.validation.whole") : null;
    return decimals > attribute.decScale ? t("profile.validation.decimals", { count: attribute.decScale }) : null;
  }
  const records = valueToSave(attribute, raw);
  if (!isObjectLike(attribute.type) || !Array.isArray(records)) return null;
  for (const field of getObjectSchema(attribute.type, attribute.objectFields)) {
    const name = field.labelKey ? t(field.labelKey) : field.label;
    let allowed = Array.isArray(stored) ? (stored as ObjectRecord[]).filter((record) => isBlankPart(record[field.key])).length : 0;
    for (const record of records as ObjectRecord[]) {
      const part = record[field.key];
      if (isBlankPart(part)) {
        if (field.required && allowed-- <= 0) return t("profile.validation.partRequired", { name });
      } else if (field.type === AttributeType.NUMBER && !Number.isFinite(Number(part))) {
        return t("profile.validation.partNumber", { name });
      }
    }
  }
  return null;
}

/** What a required field asks for once it is emptied: "Add a work email", "Add first name". */
export const clearedFieldError = (t: OrgTranslator, label: string, isWorkEmail = false): string => {
  if (isWorkEmail) return t("profile.validation.addWorkEmail");
  // "IBAN" and "2FA phone" keep their capitals; a label is otherwise written as a word inside a sentence.
  const inSentence = /^\p{Lu}\p{Ll}/u.test(label) ? label.charAt(0).toLocaleLowerCase() + label.slice(1) : label;
  return t("profile.validation.addField", { field: inSentence });
};

/**
 * Client-side pre-validation of one attribute value: an error string or null. Inline feedback only; the server
 * (UserAttributeValueWriter) is authoritative. `required` means "cannot be cleared", the rule the server applies —
 * not "must be filled", or one never-filled required attribute would block Save for the whole profile.
 */
export function attributeFieldError(t: OrgTranslator, attribute: Attribute, raw: unknown, wasFilled: boolean): string | null {
  if (attribute.required && wasFilled && isAttributeEmpty(attribute, raw)) return clearedFieldError(t, attribute.name);
  if (isEmptyValue(raw)) return null;

  switch (attribute.type) {
    case AttributeType.NUMBER: {
      const n = Number(raw);
      if (!Number.isFinite(n)) return t("profile.validation.number");
      if (NEVER_NEGATIVE.has(attribute.systemKey ?? "") && n < 0) return t("profile.validation.positive");
      return null;
    }
    case AttributeType.TEXT:
    case AttributeType.EMAIL:
    case AttributeType.URL: {
      const s = String(raw);
      if (attribute.type === AttributeType.EMAIL && !EMAIL_RE.test(s)) return t("profile.validation.email");
      if (attribute.type === AttributeType.URL && !URL_RE.test(s))
        return t("profile.validation.url");
      return null;
    }
    case AttributeType.PHONE: {
      const s = String(raw);
      const digits = s.replace(/[^0-9]/g, "");
      if (digits.length < 7 || digits.length > 15) return t("profile.validation.phone");
      return null;
    }
    case AttributeType.MULTI_SELECT: {
      const arr = Array.isArray(raw) ? raw : [raw];
      if (attribute.minSelect != null && arr.length < attribute.minSelect)
        return t("profile.validation.minSelect", { count: attribute.minSelect });
      if (attribute.maxSelect != null && arr.length > attribute.maxSelect)
        return t("profile.validation.maxSelect", { count: attribute.maxSelect });
      return null;
    }
    default:
      return null;
  }
}
