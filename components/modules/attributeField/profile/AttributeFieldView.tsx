"use client";

import { useTranslations } from "next-intl";
import { LanguagesAttributeView } from "@/components/modules/publicProfile/components/attribute";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { TagChip } from "@/components/ui/TagChip";
import { useDisplayLanguage } from "@/lib/date";
import type { Attribute } from "@/models/attribute/Attribute";
import { AttributeType } from "@/models/attribute/AttributeType";
import { parseDocumentValue, parsePersonValue } from "@/models/attribute/attributeValue";
import { countryCodeOf } from "@/models/attribute/managedCatalogs";
import { getObjectSchema } from "@/models/attribute/objectFields";
import { addressLines } from "@/models/attribute/objectValueSummary";
import { resolveMultiOptions, resolveSingleOption } from "../reading/attributeOptions";
import { DocumentValueLink } from "./DocumentValueLink";
import { ObjectRecordsView } from "../reading/RecordsView";
import { useAttributeText } from "../reading/useAttributeText";

/** An attribute's value on a profile: links, tags and records where one line of words is not enough. */
export function AttributeFieldView({ attribute, rawValue }: { attribute: Attribute; rawValue: unknown }) {
  const tCommon = useTranslations("common");
  const textOf = useAttributeText();
  const t = attribute.type;

  if (rawValue == null || (typeof rawValue === "string" && rawValue.trim() === "")) {
    return <span className="text-tertiary">{tCommon("values.notSet")}</span>;
  }

  switch (t) {
    case AttributeType.URL: {
      const href = String(rawValue);
      return (
        <a href={href} target="_blank" rel="noreferrer" className="break-all text-accent-text underline-offset-4 hover:underline">
          {href}
        </a>
      );
    }

    case AttributeType.EMAIL: {
      const email = String(rawValue);
      return (
        <a href={`mailto:${email}`} className="break-all underline-offset-4 hover:underline">
          {email}
        </a>
      );
    }

    case AttributeType.PHONE: {
      const phone = String(rawValue);
      return (
        <a href={`tel:${phone.replace(/\s+/g, "")}`} className="underline-offset-4 hover:underline">
          {phone}
        </a>
      );
    }

    case AttributeType.SELECT: {
      const { label, color } = resolveSingleOption(attribute, rawValue);

      if (!label) {
        return <span className="text-tertiary">{tCommon("values.notSet")}</span>;
      }

      return <OptionBadge label={label} color={color}/>;
    }

    case AttributeType.MULTI_SELECT: {
      const parts = resolveMultiOptions(attribute, rawValue);

      if (!parts.length) {
        return <span className="text-tertiary">{tCommon("values.notSet")}</span>;
      }

      return (
        <span className="inline-flex flex-wrap gap-2">
          {parts.map((p) => (
            <OptionBadge key={p.key} label={p.label} color={p.color}/>
          ))}
        </span>
      );
    }

    case AttributeType.PERSON: {
      // The backend resolves the stored user id into {id, name}; an id it can't resolve (deleted
      // user, or free text written before values were validated) falls through as raw text.
      const person = parsePersonValue(rawValue);
      if (person) {
        return (
          <UserChip id={person.id} name={person.name} />
        );
      }

      return <span>{String(rawValue)}</span>;
    }

    case AttributeType.DOCUMENT: {
      const file = parseDocumentValue(rawValue);
      return file ? <DocumentValueLink file={file} /> : <span className="text-tertiary">{tCommon("values.notSet")}</span>;
    }

    case AttributeType.OBJECT:
      // Languages read as on the public profile: the language, its level and the bars — not a table of records.
      if (attribute.systemKey === "LANGUAGES") return <LanguagesAttributeView value={rawValue} />;
      return (
        <ObjectRecordsView fields={getObjectSchema(t, attribute.objectFields)} value={rawValue} />
      );

    case AttributeType.ADDRESS:
      return <AddressView value={rawValue} />;

    case AttributeType.LONG_TEXT:
      return <p className="whitespace-pre-wrap break-words">{String(rawValue)}</p>;

    case AttributeType.COUNTRY:
      return (
        <span className="inline-flex items-center gap-2">
          <CountryFlag countryCode={countryCodeOf(String(rawValue))} />
          {textOf(t, rawValue)}
        </span>
      );

    default: {
      const text = textOf(t, rawValue, attribute);
      return text ? <span>{text}</span> : <span className="text-tertiary">{tCommon("values.notSet")}</span>;
    }
  }
}

function AddressView({ value }: { value: unknown }) {
  const language = useDisplayLanguage();
  const record = (Array.isArray(value) ? value[0] : undefined) as Record<string, unknown> | undefined;
  return (
    <span className="flex flex-col">
      {addressLines(record ?? {}, language).map((line, index) => <span key={index}>{line}</span>)}
    </span>
  );
}

/** An option of a list field, as the tag it is: its colour's dot and its name. */
function OptionBadge({ label, color }: { label: string; color?: string | null }) {
  // An option the company gave no colour is plain, not gray.
  return color === null ? <>{label}</> : <TagChip color={color}>{label}</TagChip>;
}
