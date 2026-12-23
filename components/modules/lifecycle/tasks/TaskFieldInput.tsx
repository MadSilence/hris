"use client";

import { useTranslations } from "next-intl";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { HomeAddressFields, hasCountry, homeAddressOf, isHomeAddress } from "@/components/modules/homeAddress";
import type { AttributeKey } from "@/models/attribute/systemKeys";
import { DecimalInput } from "@/components/ui/DecimalInput";
import { Checkbox } from "@/components/desact/checkbox";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { DatePicker } from "@/components/ui/DatePicker";
import { SearchableSelect } from "@/components/ui/SearchableSelect";

/** A field a fill-in-fields task asks for, as either surface renders it. */
export type TaskField = {
  id: string;
  name: string | null;
  type: string | null;
  isRequired: boolean;
  isFilled: boolean;
  options: { id: string; label: string }[];
  systemKey?: AttributeKey | null;
  /** The home address as it stands; null when the reader is not the person it is about. */
  value?: Record<string, string> | null;
  countryGivesHolidays?: boolean;
};

/**
 * The field types a task can ask for in place — on the joiner's link page and in a task row. Anything else
 * (a person, a reference, money, a repeatable object, an address other than the reader's own home) has no form
 * here: a link-page task refuses it, and the task row sends the reader to the profile instead.
 */
export const INLINE_FIELD_TYPES = new Set([
  "TEXT", "LONG_TEXT", "NUMBER", "EMAIL", "URL", "PHONE", "DATE", "CHECKBOX", "SELECT", "MULTI_SELECT",
]);

type Asked = Pick<TaskField, "type" | "systemKey" | "value">;

const asksHomeAddress = (field: Asked) => isHomeAddress(field) && field.value != null;

export const canFillInPlace = (fields: Asked[]) =>
  fields.length > 0 && fields.every((f) => f.type !== null && (INLINE_FIELD_TYPES.has(f.type) || asksHomeAddress(f)));

/** The home address leads the fields it is asked with. */
export const homeAddressFirst = <F extends Asked>(fields: F[]): F[] =>
  [...fields].sort((a, b) => Number(isHomeAddress(b)) - Number(isHomeAddress(a)));

/** A home address with no country, as typed so far: saving it would leave the task open. */
export const lacksCountry = (field: Asked, typed: unknown): boolean =>
  asksHomeAddress(field) && !hasCountry(typed ?? [field.value]);

export function TaskFieldInput({ field, value, onChange, disabled, grouped = false, error }: {
  field: TaskField; value: unknown; onChange: (v: unknown) => void; disabled: boolean;
  /** Asked together with other fields: the home address is then a group with a heading, set off by a line. */
  grouped?: boolean;
  /** What is wrong with the home address's country; any other field's message is the caller's. */
  error?: string | null;
}) {
  const t = useTranslations("lifecycle");
  const id = `field-${field.id}`;
  const name = field.name ?? t("shared.field");
  const filledMark = field.isFilled ? (
    <Icon icon={Tick02Icon} size="sm" label={t("shared.filled")} className="ml-1 inline-block size-3.5 align-middle text-success" />
  ) : null;
  const label = (
    <RequiredLabel htmlFor={id} required={field.isRequired}>
      {name}{filledMark}
    </RequiredLabel>
  );

  if (asksHomeAddress(field)) {
    return (
      <div role="group" aria-label={name} className={grouped ? "border-b border-divider pb-5" : undefined}>
        {grouped && <p className="mb-4 text-task-body font-semibold text-primary">{name}</p>}
        <HomeAddressFields
          value={homeAddressOf(value ?? [field.value])}
          onChange={(address) => onChange([address])}
          countryGivesHolidays={field.countryGivesHolidays}
          countryError={error}
          disabled={disabled}
        />
      </div>
    );
  }

  switch (field.type) {
    case "SELECT":
      return (
        <div className="space-y-1.5">
          {label}
          <SearchableSelect
            id={id}
            options={field.options.map((o) => ({ value: o.id, label: o.label }))}
            value={typeof value === "string" && value ? value : null}
            onChange={(v) => v && onChange(v)}
            placeholder={t("shared.selectPlaceholder")}
            disabled={disabled}
            clearable={false}
          />
        </div>
      );
    case "MULTI_SELECT": {
      const picked = Array.isArray(value) ? (value as string[]) : [];
      return (
        <div className="space-y-1.5">
          {label}
          {field.options.map((o) => (
            <label key={o.id} className="flex items-center gap-2 text-body">
              <Checkbox
                checked={picked.includes(o.id)}
                disabled={disabled}
                onCheckedChange={(c) => onChange(c ? [...picked, o.id] : picked.filter((x) => x !== o.id))}
              />
              {o.label}
            </label>
          ))}
        </div>
      );
    }
    case "CHECKBOX":
      return (
        <label className="flex items-center gap-2 text-body">
          <Checkbox id={id} checked={value === true} disabled={disabled} onCheckedChange={(c) => onChange(c === true)} />
          {name}{filledMark}
        </label>
      );
    case "DATE":
      return (
        <div className="space-y-1.5">
          {label}
          <DatePicker id={id} value={typeof value === "string" ? value : ""} onChange={onChange} disabled={disabled} ariaLabel={name} clearable={!field.isRequired} />
        </div>
      );
    case "NUMBER":
      return (
        <div className="space-y-1.5">
          {label}
          <DecimalInput id={id} value={typeof value === "string" ? value : ""} onValueChange={onChange} disabled={disabled} />
        </div>
      );
    default:
      return (
        <div className="space-y-1.5">
          {label}
          <Input
            id={id}
            type={field.type === "EMAIL" ? "email"
              : field.type === "URL" ? "url" : field.type === "PHONE" ? "tel" : "text"}
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
          />
        </div>
      );
  }
}
