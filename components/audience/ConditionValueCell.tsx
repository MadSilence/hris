"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { isMultiOp, isRangeOp, type ConditionRow } from "@/components/audience/conditionRow";
import { DecimalInput } from "@/components/ui/DecimalInput";
import { Input } from "@/components/desact/input";
import { optionChip } from "@/components/audience/optionChip";
import { UserPickerField } from "@/components/ui/UserPickerField/UserPickerField";
import { useUser } from "@/components/hooks/useUser/useUser";
import type { FieldDTO } from "@/models/user/fields";
import { DatePicker, DateRangePicker } from "@/components/ui/DatePicker";
import { Combobox } from "@/components/ui/Combobox";
import { isValuelessOperator, personOf, personOperand, type AudienceField, type AudienceOperator } from "@/components/audience/fieldCatalog";
import { withHeld } from "@/components/hooks/useReferenceOptions";
import { useAudienceFieldOptions, type AudienceOption } from "@/components/audience/hooks/useAudienceFieldOptions";
import { useRelativeDateWords } from "@/components/audience/hooks/useRelativeDateWords";

/**
 * The value of one condition, by where the field's values come from: a list, a person, a date, a number or typed text.
 * Every condition builder of the product draws this one; it fills the width it is given.
 */
export const ConditionValueCell: React.FC<{
  field: AudienceField;
  dto: FieldDTO | null;
  row: ConditionRow;
  extra?: AudienceOption[];
  onPatch: (changes: Partial<ConditionRow>) => void;
}> = ({ field, dto, row, extra = [], onPatch }) => {
  const t = useTranslations("access");
  const tCommon = useTranslations("common");
  const source = field.valueSource;
  const { options: loaded, known, isLoading, hasOptions } = useAudienceFieldOptions(
    source === "boolean" ? "freeText" : source,
    dto?.options ?? null,
    dto?.type ?? null,
  );
  const relative = useRelativeDateWords();
  const op = row.op as AudienceOperator;
  if (isValuelessOperator(op)) return null;
  const booleans = [
    { id: "true", label: tCommon("values.yes") },
    { id: "false", label: tCommon("values.no") },
  ];
  const options = source === "boolean" ? booleans : withHeld(loaded, known, [row.value, ...row.values].filter((id) => !extra.some((one) => one.id === id)));

  // People are searched, not enumerated — a company-wide dropdown of employees is unusable.
  if (source === "people") {
    const picked = personOf(row);
    const pick = (id: string) => onPatch(personOperand(op, id));
    return picked ? (
      <PickedPersonField id={picked} onValue={pick} />
    ) : (
      <UserPickerField value={null} onChange={(u) => pick(u?.id ?? "")} placeholder={t("audience.builder.selectPerson")} />
    );
  }

  // Every option list here is data — the company's records, its option lists, the world's countries — so every one
  // is searched. Several values are the list's multi-pick, named on the closed field.
  if (hasOptions || source === "boolean") {
    const list = [
      ...extra.map((o) => ({ value: o.id, label: o.label })),
      ...options.map((o, at) => ({ value: o.id, label: o.label, chip: optionChip(dto, o.id), dividerBefore: at === 0 && extra.length > 0 })),
    ];
    if (isMultiOp(op)) {
      return (
        <Combobox
          multiple
          size="sm"
          options={list}
          value={row.values}
          onChange={(values) => onPatch({ values })}
          aria-label={t("audience.builder.value")}
          placeholder={isLoading ? tCommon("states.loading") : t("audience.builder.selectValues")}
          emptyLabel={list.length === 0 ? t("audience.builder.noOptions") : undefined}
          className="w-full"
          listClassName="min-w-56"
        />
      );
    }
    return (
      <Combobox
        size="sm"
        options={list}
        value={row.value || null}
        onChange={(v) => v && onPatch({ value: v })}
        clearable={false}
        aria-label={t("audience.builder.value")}
        placeholder={isLoading ? tCommon("states.loading") : t("audience.builder.selectValue")}
        emptyLabel={list.length === 0 ? t("audience.builder.noOptions") : undefined}
        className="w-full"
        listClassName="min-w-56"
      />
    );
  }

  if (isRangeOp(op) || isMultiOp(op)) {
    return <SummaryValue field={field} row={row} onPatch={onPatch} />;
  }

  // The one shared date field — a raw `<input type="date">` is the browser's control, not ours.
  if (source === "date") {
    const words = relative(row.value);
    return (
      <DatePicker
        className="h-7 w-full"
        value={words ? "" : row.value}
        placeholder={words ?? undefined}
        onChange={(v) => onPatch({ value: v })}
        ariaLabel={t("audience.builder.value")}
      />
    );
  }

  if (source === "number") {
    return (
      <DecimalInput
        className="h-7 w-full bg-card text-label"
        value={row.value}
        aria-label={t("audience.builder.value")}
        onValueChange={(v) => onPatch({ value: v })}
      />
    );
  }

  return (
    <Input
      className="h-7 w-full bg-card text-label"
      value={row.value}
      aria-label={t("audience.builder.value")}
      onChange={(e) => onPatch({ value: e.target.value })}
    />
  );
};

/**
 * A range ("between") or several typed values, in the value cell itself: dates use the shared date field in range mode,
 * numbers their two ends side by side, typed values one comma-separated field.
 */
const SummaryValue: React.FC<{
  field: AudienceField;
  row: ConditionRow;
  onPatch: (changes: Partial<ConditionRow>) => void;
}> = ({ field, row, onPatch }) => {
  const t = useTranslations("access");
  const relative = useRelativeDateWords();
  const op = row.op as AudienceOperator;

  if (isRangeOp(op) && field.valueSource === "date") {
    const from = relative(row.value);
    const to = relative(row.valueTo);
    const words = from && to ? t("audience.relativeDate.range", { from, to }) : null;
    return (
      <DateRangePicker
        className="h-7 px-2 text-label"
        value={!words && row.value && row.valueTo ? { start: row.value, end: row.valueTo } : null}
        onChange={(range) => onPatch({ value: range?.start ?? "", valueTo: range?.end ?? "" })}
        clearable={false}
        placeholder={words ?? t("audience.builder.selectValue")}
        ariaLabel={t("audience.builder.value")}
      />
    );
  }

  if (isRangeOp(op)) {
    // Only dates and numbers have a range, and dates are drawn above.
    const end = (part: "value" | "valueTo", label: string) => (
      <DecimalInput
        className="h-7 min-w-0 flex-1 bg-card text-label"
        value={row[part]}
        aria-label={label}
        onValueChange={(v) => onPatch({ [part]: v })}
      />
    );
    return (
      <div className="flex min-w-0 items-center gap-1.5">
        {end("value", t("audience.builder.from"))}
        {end("valueTo", t("audience.builder.to"))}
      </div>
    );
  }

  return <TypedValues values={row.values} onChange={(values) => onPatch({ values })} />;
};

/** Several typed values in one field, comma-separated; the text is kept as typed until the field is left. */
const TypedValues: React.FC<{ values: string[]; onChange: (values: string[]) => void }> = ({ values, onChange }) => {
  const t = useTranslations("access");
  const [text, setText] = useState<string | null>(null);
  const split = (raw: string) => raw.split(",").map((v) => v.trim()).filter(Boolean);
  return (
    <Input
      className="h-7 w-full bg-card text-label"
      value={text ?? values.join(", ")}
      aria-label={t("audience.builder.typedValues")}
      onChange={(e) => {
        setText(e.target.value);
        onChange(split(e.target.value));
      }}
      onBlur={() => setText(null)}
    />
  );
};

/** A rule stores only the person's id; the name is read back here, or the picker would draw "Unknown". */
const PickedPersonField: React.FC<{ id: string; onValue: (v: string) => void }> = ({ id, onValue }) => {
  const t = useTranslations("access");
  const { data } = useUser(id);
  const value = data
    ? { id, firstName: data.firstName, lastName: data.lastName, preferredName: data.preferredName, email: data.email, avatarUrl: data.avatarUrl }
    : { id };
  return (
    <UserPickerField
      value={value}
      onChange={(user) => onValue(user?.id ?? "")}
      placeholder={t("audience.builder.selectPerson")}
    />
  );
};
