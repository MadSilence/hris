import * as React from "react";
import { useTranslations } from "next-intl";
import { Attribute } from "@/models/attribute/Attribute";
import { AttributeType } from "@/models/attribute/AttributeType";
import { catalogLabel, getCatalogOptions } from "@/models/attribute/managedCatalogs";
import {
  optionValueId,
  sameOptionId,
  optionValueLabel,
  parseCheckboxValue,
  parsePersonValue,
} from "@/models/attribute/attributeValue";
import { type DateFormatter, useDateFormatter, useDisplayLanguage } from "@/lib/date";
import {
  UserPickerField,
  type PickedUser,
} from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { getObjectSchema } from "@/models/attribute/objectFields";
import {
  ObjectRecordsView,
  ObjectRecordsEditor,
  SingleRecordView,
  SingleRecordEditor,
} from "./ObjectAttributeField";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";

import { Input } from "@/components/desact/input";
import { Textarea } from "@/components/desact/textarea";
import { DatePicker } from "@/components/ui/DatePicker";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { TagChip } from "@/components/ui/TagChip";
import { FormError } from "@/components/feedback/FormError";

export type PersonalInfoAttributesRowProps = {
  attribute: Attribute;
  rawValue: unknown;

  /** Sensitive field the caller may not view: the server already replaced the value with a mask. */
  masked?: boolean;
  isEdit?: boolean;
  /**
   * Did this field have a value before the edit started? `required` means "you may not clear it",
   * not "you may not save while it is empty" — a field that arrived empty must not hold the whole
   * profile hostage for everyone who opens it.
   */
  wasFilled?: boolean;
  onChange?: (v: unknown) => void;
  onValidityChange?: (error: string | null) => void;
};

export const PersonalInfoAttributesRow: React.FC<PersonalInfoAttributesRowProps> = ({
  attribute,
  rawValue,
  masked = false,
  isEdit = false,
  wasFilled = false,
  onChange,
  onValidityChange,
}) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const error = isEdit ? fieldError(t, attribute, rawValue, wasFilled) : null;

  // Report this field's validity up so the container can block Save.
  const onValidityChangeRef = React.useRef(onValidityChange);
  onValidityChangeRef.current = onValidityChange;
  React.useEffect(() => {
    onValidityChangeRef.current?.(error);
  }, [error]);
  React.useEffect(() => () => onValidityChangeRef.current?.(null), []);

  return (
    <div className="grid grid-cols-[minmax(14rem,18rem)_1fr] gap-5 py-4">
      <div className="text-body text-tertiary">
        <span>{attribute.name}</span>
        {attribute.required && (
          <span className="ml-0.5 text-danger-text" title={tCommon("fields.required")}>*</span>
        )}
        {attribute.description && (
          <p className="mt-0.5 text-hint text-tertiary/80">
            {attribute.description}
          </p>
        )}
      </div>
      <div className="text-body text-primary">
        {masked ? (
          // The server sent a placeholder, not a value — render it as-is. Going through the
          // type-specific renderers would turn "••••" into "Not set" for options and dates.
          <span
            className="text-tertiary"
            title={t("profile.fields.maskedValue")}
          >
            {rawValue == null ? "" : String(rawValue)}
          </span>
        ) : !isEdit ? (
          <ViewValue attribute={attribute} rawValue={rawValue}/>
        ) : (
          <>
            <EditValue attribute={attribute} rawValue={rawValue} onChange={onChange!}/>
            {error && <FormError message={error} />}
          </>
        )}
      </div>
    </div>
  );
};

/* ---------- View ---------- */

function ViewValue({ attribute, rawValue }: { attribute: Attribute; rawValue: unknown }) {
  const tCommon = useTranslations("common");
  const formatDisplayDate = useDateFormatter();
  const language = useDisplayLanguage();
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
        <a href={`mailto:${email}`} className="break-all text-accent-text underline-offset-4 hover:underline">
          {email}
        </a>
      );
    }

    case AttributeType.PHONE: {
      const phone = String(rawValue);
      return (
        <a href={`tel:${phone.replace(/\s+/g, "")}`} className="text-accent-text underline-offset-4 hover:underline">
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

    case AttributeType.NUMBER: {
      const n = Number(rawValue);
      if (!Number.isFinite(n)) return <span>{String(rawValue)}</span>;
      // `decScale` picked the storage column and nothing else, so a salary declared to two decimals
      // was stored as 1200.50 and displayed as 1200.5. It is a property of the field, so it decides
      // how the value reads as well as where it lives.
      return <span>{attribute.decScale != null ? n.toFixed(attribute.decScale) : String(n)}</span>;
    }

    case AttributeType.CHECKBOX:
      // Values arrive as strings, so a stored `false` is the truthy string "false".
      return <span>{parseCheckboxValue(rawValue) ? tCommon("values.yes") : tCommon("values.no")}</span>;

    case AttributeType.OBJECT:
      return (
        <ObjectRecordsView fields={getObjectSchema(t, attribute.objectFields)} value={rawValue} />
      );

    case AttributeType.ADDRESS:
    case AttributeType.MONEY:
      return <SingleRecordView fields={getObjectSchema(t)} value={rawValue} />;

    case AttributeType.LONG_TEXT:
      return <p className="whitespace-pre-wrap break-words">{String(rawValue)}</p>;

    case AttributeType.COUNTRY:
    case AttributeType.LANGUAGE:
      return <span>{catalogLabel(t, String(rawValue), language)}</span>;

    case AttributeType.TEXT:
    default:
      return <span>{String(rawValue)}</span>;
  }
}

/** An option of a list field, as the tag it is (SPEC § 13.4): its colour's dot and its name. */
function OptionBadge({ label, color }: { label: string; color?: string }) {
  return <TagChip color={color}>{label}</TagChip>;
}

/* ---------- Edit ---------- */

function EditValue({
  attribute,
  rawValue,
  onChange,
}: {
  attribute: Attribute;
  rawValue: unknown;
  onChange: (v: unknown) => void;
}) {
  const tOrg = useTranslations("organization");
  const language = useDisplayLanguage();
  const t = attribute.type;

  switch (t) {
    case AttributeType.TEXT:
    case AttributeType.URL:
    case AttributeType.EMAIL:
    case AttributeType.PHONE:
    case AttributeType.NUMBER: {
      const isNum = t === AttributeType.NUMBER;
      return (
        <Input
          type={
            isNum
              ? "number"
              : t === AttributeType.EMAIL
                ? "email"
                : t === AttributeType.PHONE
                  ? "tel"
                  : "text"
          }
          value={rawValue == null ? "" : String(rawValue)}
          placeholder={attribute.defaultValue ?? undefined}
          onChange={(e) => onChange(e.target.value)}
          min={isNum ? attribute.minValue ?? undefined : undefined}
          max={isNum ? attribute.maxValue ?? undefined : undefined}
          step={isNum ? (attribute.decScale != null ? String(Math.pow(10, -attribute.decScale)) : "1") : undefined}
          minLength={!isNum ? attribute.minLength ?? undefined : undefined}
          maxLength={!isNum ? attribute.maxLength ?? undefined : undefined}
          pattern={!isNum ? attribute.regex ?? undefined : undefined}
        />
      );
    }

    case AttributeType.LONG_TEXT:
      return (
        <Textarea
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
      const options = getCatalogOptions(t, language);
      const cur = rawValue == null || rawValue === "" ? undefined : String(rawValue);

      return (
        <SearchableSelect
          options={options}
          value={cur || null}
          onChange={(v) => v && onChange(v)}
          placeholder={tOrg("profile.fields.selectPlaceholder")}
          clearable={false}
        />
      );
    }

    case AttributeType.OBJECT:
      return (
        <ObjectRecordsEditor
          fields={getObjectSchema(t, attribute.objectFields)}
          value={rawValue}
          onChange={(records) => onChange(records)}
        />
      );

    case AttributeType.ADDRESS:
    case AttributeType.MONEY:
      return (
        <SingleRecordEditor
          fields={getObjectSchema(t)}
          value={rawValue}
          onChange={(records) => onChange(records)}
        />
      );

    case AttributeType.DATE: {
      const iso = toInputDateValue(rawValue);

      return (
        <DatePicker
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

      return (
        <SearchableSelect
          options={options.map((o) => ({ value: o.id, label: o.value }))}
          value={cur ?? null}
          onChange={(v) => v && onChange(v)}
          placeholder={tOrg("profile.fields.selectPlaceholder")}
          clearable={false}
        />
      );
    }

    case AttributeType.MULTI_SELECT: {
      const opts = attribute.options ?? [];
      const curSet = new Set<string>(
        (rawValue == null ? [] : Array.isArray(rawValue) ? rawValue : [rawValue]).map(String)
      );

      return (
        <div style={{ display: "grid", gap: "6px" }}>
          {opts.map((o) => {
            const checked = curSet.has(o.id);

            return (
              <label key={o.id} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => {
                    const next = new Set(curSet);

                    if (e.target.checked) {
                      next.add(o.id);
                    } else {
                      next.delete(o.id);
                      next.delete(o.value);
                    }

                    onChange(Array.from(next));
                  }}
                />
                <span>{o.value}</span>
              </label>
            );
          })}
        </div>
      );
    }

    case AttributeType.CHECKBOX:
      return (
        <input
          type="checkbox"
          checked={parseCheckboxValue(rawValue)}
          onChange={(e) => onChange(e.target.checked)}
        />
      );

    case AttributeType.PERSON:
      return <PersonEditor rawValue={rawValue} onChange={onChange}/>;

    default:
      return (
        <Input
          value={rawValue == null ? "" : String(rawValue)}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
}

/* ---------- validation (mirrors server-side UserAttributeValueWriter) ---------- */

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const URL_RE = /^https?:\/\/\S+$/i;

export function isEmptyValue(raw: unknown): boolean {
  return (
    raw === null ||
    raw === undefined ||
    (typeof raw === "string" && raw.trim() === "") ||
    (Array.isArray(raw) && raw.length === 0)
  );
}

/** Client-side pre-validation for a single attribute value. Returns an error string or null.
 *  The server (UserAttributeValueWriter) remains authoritative; this is just inline feedback.
 *
 *  `required` is enforced as "cannot be cleared", which is the rule the server applies
 *  (`clear && attr.isRequired()`). Enforcing "must be filled" here instead made the client stricter
 *  than the API: one required attribute nobody had ever filled in disabled Save for the whole
 *  profile, and every other edit on the page with it. */
/**
 * The PERSON editor.
 *
 * The value is **read** as the `{id, name}` the backend resolves and **written** as the bare id,
 * which is what `UserAttributeValueWriter` accepts — so the moment someone picks, the draft holds an
 * id that can no longer name anybody. Hence the memory of the last selection: the displayed person
 * is derived from the value plus that memory, never stored in place of it, so Cancel and a landed
 * save both put the row back where the server says it should be.
 *
 * Candidates come from the audience engine, which resolves them against the caller's scope — the
 * picker cannot offer people this caller is not allowed to see.
 */
function PersonEditor({
  rawValue,
  onChange,
}: {
  rawValue: unknown;
  onChange: (v: unknown) => void;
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
      onChange={(u) => {
        setLastPicked(u);
        onChange(u?.id ?? null);
      }}
    />
  );
}

type OrgTranslator = ReturnType<typeof useTranslations<"organization">>;

function fieldError(t: OrgTranslator, attribute: Attribute, raw: unknown, wasFilled: boolean): string | null {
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
  // Read, not scanned: "22 Jan 1965" (QA34), never "22.01.1965".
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
 * Option values reach this component as option **ids** — `PersonalInfoContainer` unwraps the
 * `{ id, label }` pair once, on the way in. The colour lives only in the catalogue, so the option is
 * still looked up here; matching on the option's *text* used to happen too, in three places, each
 * half-written, and that is gone.
 */

function resolveSingleOption(
  attribute: Attribute,
  raw: unknown,
): { label: string | null; color: string | undefined } {
  if (raw == null) return { label: null, color: undefined };
  const id = optionValueId(raw) ?? String(raw);
  const found = attribute.options?.find((o) => sameOptionId(o.id, id));

  // An id with no option behind it — deleted after the value was written — shows the label it was
  // read with, or the id itself: the value exists, and pretending otherwise loses it silently.
  return { label: found?.value ?? optionValueLabel(raw), color: found?.color };
}

function resolveMultiOptions(
  attribute: Attribute,
  raw: unknown,
): Array<{ key: string; label: string; color?: string }> {
  const arr = raw == null ? [] : Array.isArray(raw) ? raw : [raw];

  return arr.map((val) => {
    const id = optionValueId(val) ?? String(val);
    const found = attribute.options?.find((o) => sameOptionId(o.id, id));
    return found
      ? { key: found.id, label: found.value, color: found.color }
      : { key: id, label: optionValueLabel(val) ?? id };
  });
}
