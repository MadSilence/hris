import * as React from "react";
import { formatAttributeNumber } from "@/models/attribute/formatAttributeNumber";
import { useTranslations } from "next-intl";
import { Attribute } from "@/models/attribute/Attribute";
import { AttributeType } from "@/models/attribute/AttributeType";
import { catalogLabel, countryCodeOf, getCatalogOptions } from "@/models/attribute/managedCatalogs";
import {
  optionValueId,
  sameOptionId,
  optionValueLabel,
  parseCheckboxValue,
  parseDocumentValue,
  parsePersonValue,
} from "@/models/attribute/attributeValue";
import { rowLayout } from "./rowLayout";
import { type DateFormatter, useDateFormatter, useDisplayLanguage, useDisplayLocale } from "@/lib/date";
import {
  UserPickerField,
  type PickedUser,
} from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { getObjectSchema, parseObjectFields } from "@/models/attribute/objectFields";
import {
  ObjectRecordsView,
  ObjectRecordsEditor,
  SingleRecordView,
  SingleRecordEditor,
} from "./ObjectAttributeField";
import { DocumentPicker, DocumentValueLink } from "../DocumentField";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";

import { HomeAddressFields, homeAddressOf, isHomeAddress } from "@/components/modules/homeAddress";
import { Input } from "@/components/desact/input";
import { DecimalInput } from "@/components/ui/DecimalInput";
import { Textarea } from "@/components/desact/textarea";
import { DatePicker } from "@/components/ui/DatePicker";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { Combobox } from "@/components/ui/Combobox";
import { TagChip } from "@/components/ui/TagChip";
import { FormError } from "@/components/feedback/FormError";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { LanguagesAttributeEditor, LanguagesAttributeView } from "@/components/modules/publicProfile/components/attribute";

export type PersonalInfoAttributesRowProps = {
  attribute: Attribute;
  rawValue: unknown;

  isEdit?: boolean;
  /**
   * Did this field have a value before the edit started? `required` means "you may not clear it",
   * not "you may not save while it is empty" — a field that arrived empty must not hold the whole
   * profile hostage for everyone who opens it.
   */
  wasFilled?: boolean;
  onChange?: (v: unknown) => void;
  onValidityChange?: (error: string | null) => void;
  /** In a narrow column (the welcome, *Finish your profile*): the label takes a share, not a fixed width. */
  compact?: boolean;
};

export const PersonalInfoAttributesRow: React.FC<PersonalInfoAttributesRowProps> = ({
  attribute,
  rawValue,
  isEdit = false,
  wasFilled = false,
  onChange,
  onValidityChange,
  compact = false,
}) => {
  const t = useTranslations("organization");
  const error = isEdit ? attributeFieldError(t, attribute, rawValue, wasFilled) : null;

  // Report this field's validity up so the container can block Save.
  const onValidityChangeRef = React.useRef(onValidityChange);
  onValidityChangeRef.current = onValidityChange;
  React.useEffect(() => {
    onValidityChangeRef.current?.(error);
  }, [error]);
  React.useEffect(() => () => onValidityChangeRef.current?.(null), []);

  return (
    <div className={rowLayout(compact)}>
      <div className="text-body text-tertiary">
        <span>{attribute.name}</span>
        {attribute.required && (
          <RequiredMark />
        )}
        {attribute.description && (
          <p className="mt-0.5 text-hint text-tertiary/80">
            {attribute.description}
          </p>
        )}
      </div>
      <div className="text-body text-primary">
        {!isEdit ? (
          <ViewValue attribute={attribute} rawValue={rawValue}/>
        ) : (
          <>
            <EditValue attribute={attribute} rawValue={rawValue} onChange={onChange!} invalid={Boolean(error)}/>
            {error && <FormError message={error} />}
          </>
        )}
      </div>
    </div>
  );
};

/* ---------- View ---------- */

export function ViewValue({ attribute, rawValue }: { attribute: Attribute; rawValue: unknown }) {
  const tCommon = useTranslations("common");
  const formatDisplayDate = useDateFormatter();
  const language = useDisplayLanguage();
  const locale = useDisplayLocale();
  const t = attribute.type;

  if (
    rawValue === null ||
    rawValue === undefined ||
    (typeof rawValue === "string" && rawValue.trim() === "")
  ) {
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

    case AttributeType.DATE: {
      const s = formatDate(rawValue, !!attribute.dateHideYear, formatDisplayDate);
      return <span>{s}</span>;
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

    case AttributeType.NUMBER: {
      const n = Number(rawValue);
      if (!Number.isFinite(n)) return <span>{String(rawValue)}</span>;
      return <span>{[formatAttributeNumber(n, attribute.decScale, locale), attribute.unit].filter(Boolean).join(" ")}</span>;
    }

    case AttributeType.CHECKBOX:
      // Values arrive as strings, so a stored `false` is the truthy string "false".
      return <span>{parseCheckboxValue(rawValue) ? tCommon("values.yes") : tCommon("values.no")}</span>;

    case AttributeType.OBJECT:
      // Languages read as on the public profile: the language, its level and the bars — not a table of records.
      if (attribute.systemKey === "LANGUAGES") return <LanguagesAttributeView value={rawValue} />;
      return (
        <ObjectRecordsView fields={getObjectSchema(t, attribute.objectFields)} value={rawValue} />
      );

    case AttributeType.ADDRESS:
      return <AddressView value={rawValue} />;

    case AttributeType.MONEY:
      return <SingleRecordView fields={getObjectSchema(t)} value={rawValue} />;

    case AttributeType.LONG_TEXT:
      return <p className="whitespace-pre-wrap break-words">{String(rawValue)}</p>;

    case AttributeType.COUNTRY:
      return (
        <span className="inline-flex items-center gap-2">
          <CountryFlag countryCode={countryCodeOf(String(rawValue))} />
          {catalogLabel(t, String(rawValue), language)}
        </span>
      );

    case AttributeType.LANGUAGE:
      return <span>{catalogLabel(t, String(rawValue), language)}</span>;

    case AttributeType.TEXT:
    default:
      return <span>{String(rawValue)}</span>;
  }
}

/** An address as it is written on an envelope: the street, then the postcode and the city, then the country. */
function AddressView({ value }: { value: unknown }) {
  const language = useDisplayLanguage();
  const record = (Array.isArray(value) ? value[0] : undefined) as Record<string, unknown> | undefined;
  const part = (key: string) => (record?.[key] == null ? "" : String(record[key]).trim());
  const country = part("country") ? catalogLabel(AttributeType.COUNTRY, part("country"), language) : "";
  const street = [part("line1"), part("line2")].filter(Boolean).join(", ");
  const place = [part("postalCode"), part("city"), part("region")].filter(Boolean).join(" ");
  return (
    <span className="flex flex-col">
      {street && <span>{street}</span>}
      {place && <span>{place}</span>}
      {country && <span>{country}</span>}
    </span>
  );
}

/** An option of a list field, as the tag it is: its colour's dot and its name. */
function OptionBadge({ label, color }: { label: string; color?: string | null }) {
  // An option the company gave no colour is plain, not gray.
  return color === null ? <>{label}</> : <TagChip color={color}>{label}</TagChip>;
}

/* ---------- Edit ---------- */

export function EditValue({
  attribute,
  rawValue,
  onChange,
  invalid = false,
  owner,
}: {
  attribute: Attribute;
  rawValue: unknown;
  onChange: (v: unknown) => void;
  /** Whose profile it is; without one it is the reader's own. */
  owner?: { id: string; name: string };
  /** The value is refused: the field takes the red border; the message under it is the row's. */
  invalid?: boolean;
}) {
  const tOrg = useTranslations("organization");
  const tCommon = useTranslations("common");
  const language = useDisplayLanguage();
  const t = attribute.type;

  switch (t) {
    case AttributeType.TEXT:
    case AttributeType.URL:
    case AttributeType.EMAIL:
    case AttributeType.PHONE:
      return (
        <Input
          aria-invalid={invalid || undefined}
          type={t === AttributeType.EMAIL ? "email" : t === AttributeType.PHONE ? "tel" : "text"}
          value={rawValue == null ? "" : String(rawValue)}
          placeholder={attribute.defaultValue ?? undefined}
          onChange={(e) => onChange(e.target.value)}
          minLength={attribute.minLength ?? undefined}
          maxLength={attribute.maxLength ?? undefined}
          pattern={attribute.regex ?? undefined}
        />
      );

    case AttributeType.NUMBER:
      return (
        <DecimalInput
          aria-invalid={invalid || undefined}
          value={rawValue == null ? "" : String(rawValue)}
          placeholder={attribute.defaultValue ?? undefined}
          onValueChange={onChange}
        />
      );

    case AttributeType.LONG_TEXT:
      return (
        <Textarea
          aria-invalid={invalid || undefined}
          value={rawValue == null ? "" : String(rawValue)}
          onChange={(e) => onChange(e.currentTarget.value)}
          minLength={attribute.minLength ?? undefined}
          maxLength={attribute.maxLength ?? undefined}
          className="min-h-24"
        />
      );

    case AttributeType.COUNTRY:
    case AttributeType.LANGUAGE:
    case AttributeType.TIMEZONE:
    case AttributeType.CURRENCY: {
      const catalogue = getCatalogOptions(t, language);
      const options = t === AttributeType.COUNTRY
        ? catalogue.map((o) => ({ ...o, icon: <CountryFlag countryCode={countryCodeOf(o.value)} /> }))
        : catalogue;
      const cur = rawValue == null || rawValue === "" ? undefined : String(rawValue);
      const placeholder = t === AttributeType.COUNTRY
        ? tOrg("profile.fields.pickCountry")
        : t === AttributeType.CURRENCY
          ? tOrg("profile.fields.pickCurrency")
          : tOrg("profile.fields.selectPlaceholder");

      return (
        <SearchableSelect
          aria-invalid={invalid || undefined}
          options={options}
          value={cur || null}
          onChange={(v) => v && onChange(v)}
          placeholder={placeholder}
          clearable={false}
        />
      );
    }

    case AttributeType.OBJECT:
      // A level is one of five, picked from a menu — free text would never match the bars.
      if (attribute.systemKey === "LANGUAGES") return <LanguagesAttributeEditor value={rawValue} onChange={onChange} />;
      return (
        <ObjectRecordsEditor
          fields={getObjectSchema(t, attribute.objectFields)}
          value={rawValue}
          onChange={(records) => onChange(records)}
        />
      );

    case AttributeType.ADDRESS:
    case AttributeType.MONEY:
      if (isHomeAddress(attribute)) {
        return <HomeAddressFields value={homeAddressOf(rawValue)} onChange={(address) => onChange([address])} />;
      }
      return (
        <SingleRecordEditor
          fields={getObjectSchema(t)}
          value={rawValue}
          start={t === AttributeType.MONEY && attribute.currency ? { currency: attribute.currency } : undefined}
          onChange={(records) => onChange(records)}
        />
      );

    case AttributeType.DATE: {
      const iso = toInputDateValue(rawValue);

      return (
        <DatePicker
          invalid={invalid}
          value={iso}
          min={attribute.minDate ?? undefined}
          max={attribute.maxDate ?? undefined}
          onChange={onChange}
        />
      );
    }

    case AttributeType.SELECT: {
      const options = attribute.options ?? [];
      const cur = rawValue == null ? null : String(rawValue);

      // Up to three options are read at a glance, so they are all on show.
      if (options.length > 0 && options.length <= SEGMENTED_MAX) {
        return (
          <SegmentedControl
            options={options.map((o) => ({ value: o.id, label: o.value }))}
            value={options.find((o) => sameOptionId(o.id, cur ?? ""))?.id ?? null}
            onChange={(v) => onChange(v)}
            aria-label={attribute.name}
            fill={false}
          />
        );
      }

      return (
        <SearchableSelect
          aria-invalid={invalid || undefined}
          options={options.map((o) => ({ value: o.id, label: o.value }))}
          value={cur ?? null}
          onChange={(v) => v && onChange(v)}
          placeholder={tOrg("profile.fields.selectPlaceholder")}
          clearable={false}
        />
      );
    }

    case AttributeType.MULTI_SELECT: {
      const chosen = (rawValue == null ? [] : Array.isArray(rawValue) ? rawValue : [rawValue]).map(String);
      return (
        <Combobox
          invalid={invalid}
          multiple
          chips
          aria-label={attribute.name}
          options={(attribute.options ?? []).map((o) => ({ value: o.id, label: o.value }))}
          value={chosen}
          onChange={(next) => onChange(next)}
          placeholder={tOrg("profile.fields.pickAny")}
        />
      );
    }

    case AttributeType.CHECKBOX:
      return (
        <SegmentedControl
          options={[
            { value: "true", label: tCommon("values.yes") },
            { value: "false", label: tCommon("values.no") },
          ]}
          value={rawValue == null || rawValue === "" ? null : parseCheckboxValue(rawValue) ? "true" : "false"}
          onChange={(v) => onChange(v === "true")}
          aria-label={attribute.name}
          fill={false}
        />
      );

    case AttributeType.PERSON:
      return <PersonEditor rawValue={rawValue} onChange={onChange} placeholder={tOrg("profile.fields.pickPerson")}/>;

    case AttributeType.DOCUMENT:
      return <DocumentPicker rawValue={rawValue} onChange={onChange} owner={owner} label={attribute.name} clearable={!attribute.required} invalid={invalid} />;

    default:
      return (
        <Input
          aria-invalid={invalid || undefined}
          value={rawValue == null ? "" : String(rawValue)}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
}

/* ---------- validation (mirrors server-side UserAttributeValueWriter) ---------- */

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const URL_RE = /^https?:\/\/\S+$/i;

/** A single choice of this many options or fewer is a segmented control, not a dropdown. */
const SEGMENTED_MAX = 3;

export function isEmptyValue(raw: unknown): boolean {
  return (
    raw === null ||
    raw === undefined ||
    (typeof raw === "string" && raw.trim() === "") ||
    (Array.isArray(raw) && raw.length === 0)
  );
}

/**
 * The PERSON editor: read as `{id, name}`, written as the bare id — so after a pick the draft holds an id that names
 * nobody. The displayed person is derived from the value plus a memory of the last pick, never stored in its place,
 * so Cancel and a landed save show what the server says.
 */
function PersonEditor({
  rawValue,
  onChange,
  placeholder,
}: {
  rawValue: unknown;
  onChange: (v: unknown) => void;
  placeholder?: string;
}) {
  const [lastPicked, setLastPicked] = React.useState<PickedUser | null>(null);

  const resolved = parsePersonValue(rawValue);
  const id = resolved?.id ?? (typeof rawValue === "string" && rawValue ? rawValue : null);
  const picked: PickedUser | null = resolved
    ? { id: resolved.id, firstName: resolved.name }
    : id
      ? lastPicked?.id === id
        ? lastPicked
        : { id }
      : null;

  return (
    <UserPickerField
      value={picked}
      placeholder={placeholder}
      onChange={(u) => {
        setLastPicked(u);
        onChange(u?.id ?? null);
      }}
    />
  );
}

/** Empty as a reader sees it: an address or an amount whose every part is blank holds nothing either. */
export function isAttributeEmpty(attribute: Attribute, raw: unknown): boolean {
  if (isEmptyValue(raw)) return true;
  if (attribute.type === AttributeType.ADDRESS || attribute.type === AttributeType.MONEY) {
    const record = Array.isArray(raw) ? (raw[0] as Record<string, unknown> | undefined) : undefined;
    return !record || Object.values(record).every((v) => v == null || String(v).trim() === "");
  }
  return false;
}

type OrgTranslator = ReturnType<typeof useTranslations<"organization">>;

/** A record of a group with a field left empty that has to be filled in: what is missing, or null. */
export function unfilledPartOf(t: OrgTranslator, attribute: Attribute, raw: unknown): string | null {
  if (attribute.type !== AttributeType.OBJECT || !Array.isArray(raw)) return null;
  const records = raw as Record<string, unknown>[];
  const missing = parseObjectFields(attribute.objectFields).find(
    (field) => field.required && records.some((record) => String(record[field.key] ?? "").trim() === ""));
  return missing ? t("profile.validation.partRequired", { name: missing.label }) : null;
}

/**
 * Client-side pre-validation of one attribute value: an error string or null. Inline feedback only; the server
 * (UserAttributeValueWriter) is authoritative. `required` means "cannot be cleared", the rule the server applies —
 * not "must be filled", or one never-filled required attribute would block Save for the whole profile.
 */
export function attributeFieldError(t: OrgTranslator, attribute: Attribute, raw: unknown, wasFilled: boolean): string | null {
  if (attribute.required && wasFilled && isEmptyValue(raw)) return t("profile.validation.cannotClear");
  if (isEmptyValue(raw)) return null;

  switch (attribute.type) {
    case AttributeType.NUMBER: {
      const n = Number(raw);
      if (!Number.isFinite(n)) return t("profile.validation.number");
      if (attribute.onlyPositive && n < 0) return t("profile.validation.positive");
      if (attribute.minValue != null && n < attribute.minValue) return t("profile.validation.min", { min: String(attribute.minValue) });
      if (attribute.maxValue != null && n > attribute.maxValue) return t("profile.validation.max", { max: String(attribute.maxValue) });
      return null;
    }
    case AttributeType.TEXT:
    case AttributeType.EMAIL:
    case AttributeType.URL: {
      const s = String(raw);
      if (attribute.minLength != null && s.length < attribute.minLength)
        return t("profile.validation.minLength", { count: attribute.minLength });
      if (attribute.maxLength != null && s.length > attribute.maxLength)
        return t("profile.validation.maxLength", { count: attribute.maxLength });
      if (attribute.type === AttributeType.EMAIL && !EMAIL_RE.test(s)) return t("profile.validation.email");
      if (attribute.type === AttributeType.URL && !URL_RE.test(s))
        return t("profile.validation.url");
      if (attribute.regex) {
        try {
          if (!new RegExp(attribute.regex).test(s)) return t("profile.validation.format");
        } catch {
          /* invalid pattern configured — let the server decide */
        }
      }
      return null;
    }
    case AttributeType.LONG_TEXT: {
      const s = String(raw);
      if (attribute.minLength != null && s.length < attribute.minLength)
        return t("profile.validation.minLength", { count: attribute.minLength });
      if (attribute.maxLength != null && s.length > attribute.maxLength)
        return t("profile.validation.maxLength", { count: attribute.maxLength });
      return null;
    }
    case AttributeType.PHONE: {
      const s = String(raw);
      const digits = s.replace(/[^0-9]/g, "");
      if (digits.length < 7 || digits.length > 15) return t("profile.validation.phone");
      if (attribute.minLength != null && s.length < attribute.minLength)
        return t("profile.validation.minLength", { count: attribute.minLength });
      if (attribute.maxLength != null && s.length > attribute.maxLength)
        return t("profile.validation.maxLength", { count: attribute.maxLength });
      if (attribute.regex) {
        try {
          if (!new RegExp(attribute.regex).test(s)) return t("profile.validation.format");
        } catch {
          /* invalid pattern configured — let the server decide */
        }
      }
      return null;
    }
    case AttributeType.DATE: {
      const s = String(raw);
      if (attribute.minDate && s < attribute.minDate) return t("profile.validation.minDate", { date: attribute.minDate });
      if (attribute.maxDate && s > attribute.maxDate) return t("profile.validation.maxDate", { date: attribute.maxDate });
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

/* ---------- helpers ---------- */

function parseDate(raw: unknown): Date | null {
  if (!raw) return null;

  if (typeof raw === "string") {
    const dmy = raw.trim();

    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dmy);

    if (m) {
      const y = Number(m[1]);
      const mo = Number(m[2]) - 1;
      const da = Number(m[3]);

      return new Date(Date.UTC(y, mo, da));
    }

    const d = new Date(dmy);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  const d = new Date(raw as string | number | Date);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatDate(raw: unknown, hideYear: boolean, formatDisplayDate: DateFormatter): string {
  const d = parseDate(raw);
  if (!d) return String(raw ?? "");
  // Read, not scanned: "22 Jan 1965", never "22.01.1965".
  return formatDisplayDate(d, { hideYear, style: "medium" });
}

function toInputDateValue(raw: unknown): string {
  const d = parseDate(raw);
  if (!d) return "";

  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const yyyy = d.getUTCFullYear();

  return `${yyyy}-${mm}-${dd}`;
}

/*
 * Option values reach this component as option **ids** — `PersonalInfoContainer` unwraps the `{ id, label }` pair
 * once, on the way in. The colour lives only in the catalogue, so the option is still looked up here.
 */

function resolveSingleOption(
  attribute: Attribute,
  raw: unknown,
): { label: string | null; color: string | null | undefined } {
  if (raw == null) return { label: null, color: undefined };
  const id = optionValueId(raw) ?? String(raw);
  const found = attribute.options?.find((o) => sameOptionId(o.id, id));

  // An id with no option behind it — deleted after the value was written — shows the label it was
  // read with, or the id itself: the value exists, and pretending otherwise loses it silently.
  return { label: found?.value ?? optionValueLabel(raw), color: found?.color };
}

export function resolveMultiOptions(
  attribute: Attribute,
  raw: unknown,
): Array<{ key: string; label: string; color?: string | null }> {
  const arr = raw == null ? [] : Array.isArray(raw) ? raw : [raw];

  return arr.map((val) => {
    const id = optionValueId(val) ?? String(val);
    const found = attribute.options?.find((o) => sameOptionId(o.id, id));
    return found
      ? { key: found.id, label: found.value, color: found.color }
      : { key: id, label: optionValueLabel(val) ?? id };
  });
}
