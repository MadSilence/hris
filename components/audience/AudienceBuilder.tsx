"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { DecimalInput } from "@/components/ui/DecimalInput";
import { Input } from "@/components/desact/input";
import { Checkbox } from "@/components/desact/checkbox";
import { optionChip } from "@/components/audience/optionChip";
import { useAccess } from "@/components/auth/useAccess";
import { UserPickerField } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { useUser } from "@/components/hooks/useUser/useUser";
import { canAccess } from "@/models/access";
import { catalogGate, usePeopleListFilter } from "@/components/audience/peopleListFilter";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";
import { DatePicker, DateRangePicker } from "@/components/ui/DatePicker";
import { Combobox } from "@/components/ui/Combobox";
import { cn } from "@/lib/cn";
import {
  AudienceField,
  AudienceOperator,
  buildAudienceFields,
  fieldsByUse,
  isListOperator,
  isNegativeOperator,
  isValuelessOperator,
  operatorWordKey,
  personOf,
  personOperand,
} from "@/components/audience/fieldCatalog";
import { withHeld } from "@/components/hooks/useReferenceOptions";
import { useAudienceFieldOptions, type AudienceOption } from "@/components/audience/hooks/useAudienceFieldOptions";
import { useRelativeDateWords } from "@/components/audience/hooks/useRelativeDateWords";
import { carryOperand } from "@/components/audience/carryOperand";
import {
  AddConditionButton,
  CompactSelect,
  ConditionCard,
  ConditionJoiner,
  PendingPick,
  type ConditionLayout,
} from "@/components/audience/ConditionChrome";

type Props = {
  fields: FieldDTO[] | undefined;
  /** Whether `fields` is still on its way — an empty list and an unanswered one look identical in a dropdown. */
  isLoadingFields?: boolean;
  value: FilterDTO[];
  onChange: (next: FilterDTO[]) => void;
  /**
   * Segment-level, so it lives in the foot rather than on a condition. Omit the handler and the
   * control is not rendered at all — for callers where the population is not theirs to choose.
   */
  includeInactive?: boolean;
  onIncludeInactiveChange?: (next: boolean) => void;
  /** The checkbox's words — "search" fits a picker, not an access scope, which reaches people. */
  includeInactiveLabel?: string;
  /** `line` (default): each condition on one line, for a popover or a dialog. `stacked`: two lines, for a narrow side panel. */
  layout?: ConditionLayout;
  /**
   * The popover's buttons — Reset and Apply. Given, the builder is the popover's whole body: the conditions scroll
   * inside it and the foot (the checkboxes, then these) stays under a hairline.
   */
  actions?: React.ReactNode;
  /** Off where the filter is read without today's tree of units — a report's population. */
  subUnits?: boolean;
  /** Values of a field that are no record, on top of its list — "Their office" in a role. By the field's key. */
  extraOptions?: Readonly<Record<string, AudienceOption[]>>;
  /** Having no condition is an answer: nothing is drawn but "Add a condition". */
  mayBeEmpty?: boolean;
  /** The conditions to read: nothing is offered to add or to take away. The caller disables the controls. */
  readOnly?: boolean;
  /** At the end of the line of "Add a condition". */
  aside?: React.ReactNode;
  /** Whether a condition is begun and not finished; an unfinished one is not in `value`. */
  onUnfinishedChange?: (unfinished: boolean) => void;
};

type Row = {
  id: number;
  key: string;
  op: AudienceOperator | null;
  value: string;
  valueTo: string;
  values: string[];
  includeEmpty: boolean;
};

const isMultiOp = (op: AudienceOperator) => isListOperator(op);
const isRangeOp = (op: AudienceOperator) => op === "between";

const rowComplete = (r: Row): boolean => {
  if (!r.key || !r.op) return false;
  if (isValuelessOperator(r.op)) return true;
  if (isMultiOp(r.op)) return r.values.length > 0;
  if (isRangeOp(r.op)) return r.value.trim().length > 0 && r.valueTo.trim().length > 0;
  return r.value.trim().length > 0;
};

/** What is typed in a number field and is no number yet ("1,", "abc") is a condition not finished. */
const numbersRead = (r: Row): boolean =>
  !r.op || isValuelessOperator(r.op) || [r.value, ...(isRangeOp(r.op) ? [r.valueTo] : [])].every((v) => /^-?\d+(\.\d+)?$/.test(v.trim()));

const toFilter = (r: Row): FilterDTO => {
  const op = r.op as AudienceOperator;
  // Only sent where it means something, so a positive filter's payload stays as it was.
  const base: FilterDTO = isNegativeOperator(op)
    ? { field: r.key, op, includeEmpty: r.includeEmpty }
    : { field: r.key, op };
  if (isValuelessOperator(op)) return base;
  if (isMultiOp(op)) return { ...base, values: r.values };
  if (isRangeOp(op)) return { ...base, value: r.value, valueTo: r.valueTo };
  return { ...base, value: r.value };
};

const fromFilter = (f: FilterDTO, id: number): Row => ({
  id,
  key: f.field,
  op: f.op,
  value: f.value ?? "",
  valueTo: f.valueTo ?? "",
  values: f.values ?? [],
  includeEmpty: f.includeEmpty === true,
});

let SEQ = 1;
const blankRow = (): Row => ({
  id: SEQ++, key: "", op: null, value: "", valueTo: "", values: [], includeEmpty: false,
});

/**
 * The product's one filter design for a list of people: a flat AND list of condition cards. Include empty is one
 * choice for every excluding condition.
 */
export const AudienceBuilder: React.FC<Props> = ({
  fields,
  isLoadingFields = false,
  value,
  onChange,
  includeInactive = false,
  onIncludeInactiveChange,
  includeInactiveLabel,
  layout = "line",
  actions,
  subUnits = true,
  extraOptions,
  mayBeEmpty = false,
  readOnly = false,
  aside,
  onUnfinishedChange,
}) => {
  const t = useTranslations("access");
  const { access } = useAccess();
  const inPeopleList = usePeopleListFilter();
  // Only offer fields the caller can actually see (e.g. no JOBS.TITLE VIEW → no Job filter). In a list of people the
  // grouping catalogues are not asked for: their values come from /users/group-options (peopleListFilter).
  const catalog = useMemo(
    () =>
      buildAudienceFields(
        fields,
        catalogGate(inPeopleList, (resource) => canAccess({ access, resource, action: "VIEW" })),
        { subUnits },
      ),
    [fields, access, inPeopleList, subUnits],
  );
  const [rows, setRows] = useState<Row[]>(() =>
    value.length || mayBeEmpty ? value.map((f) => fromFilter(f, SEQ++)) : [blankRow()],
  );
  // The row whose field list is open: a new condition opens it at once, and so does its operator or value pressed
  // before the field is picked.
  const [fieldOpenFor, setFieldOpenFor] = useState<number | null>(null);

  const finished = (r: Row) =>
    rowComplete(r) && (catalog.find((f) => f.key === r.key)?.valueSource !== "number" || numbersRead(r));

  const commit = (next: Row[]) => {
    setRows(next);
    onChange(next.filter(finished).map(toFilter));
  };

  const patch = (id: number, changes: Partial<Row>) =>
    commit(rows.map((r) => (r.id === id ? { ...r, ...changes } : r)));

  const excluding = rows.filter((r) => r.op && isNegativeOperator(r.op));
  const includeEmpty = excluding.length > 0 && excluding.every((r) => r.includeEmpty);

  const onPickField = (id: number, key: string) => {
    const field = catalog.find((f) => f.key === key) ?? null;
    const op = field?.operators[0] ?? null;
    patch(id, { key, op, value: "", valueTo: "", values: [], includeEmpty: op ? isNegativeOperator(op) && includeEmpty : false });
  };

  const onPickOp = (id: number, op: AudienceOperator) => {
    const row = rows.find((r) => r.id === id);
    patch(id, {
      op,
      ...(row ? carryOperand(row, op) : { value: "", valueTo: "", values: [] }),
      includeEmpty: isNegativeOperator(op) && includeEmpty,
    });
  };

  const addRow = () => {
    const row = blankRow();
    commit([...rows, row]);
    setFieldOpenFor(row.id);
  };
  const removeRow = (id: number) => {
    const next = rows.filter((r) => r.id !== id);
    commit(next.length || mayBeEmpty ? next : [blankRow()]);
  };
  const setIncludeEmpty = (next: boolean) =>
    commit(rows.map((r) => (r.op && isNegativeOperator(r.op) ? { ...r, includeEmpty: next } : r)));

  const allComplete = rows.every(finished);
  React.useEffect(() => onUnfinishedChange?.(!allComplete), [allComplete, onUnfinishedChange]);
  const popover = actions !== undefined;

  const checkboxes = (
    <>
      {onIncludeInactiveChange && (
        <FootCheckbox
          checked={includeInactive}
          onChange={onIncludeInactiveChange}
          label={includeInactiveLabel ?? t("audience.builder.includeInactive")}
        />
      )}
      {/* Only an exclusion has an opinion about people with no value at all. */}
      {excluding.length > 0 && (
        <FootCheckbox checked={includeEmpty} onChange={setIncludeEmpty} label={t("audience.builder.includeEmpty")} />
      )}
    </>
  );
  const hasCheckboxes = Boolean(onIncludeInactiveChange) || excluding.length > 0;

  const list = (
    <div className={cn("flex flex-col gap-2", popover && "min-h-0 flex-1 overflow-y-auto p-3")}>
      {rows.map((r, i) => {
        const field = catalog.find((f) => f.key === r.key) ?? null;
        const openField = () => setFieldOpenFor(r.id);
        // Somebody else's condition on a field this reader has no right to: kept as it is, or taken away.
        const unseen = r.key !== "" && !field && !isLoadingFields && fields !== undefined;
        return (
          <React.Fragment key={r.id}>
            {i > 0 && <ConditionJoiner />}
            <ConditionCard
              layout={layout}
              removeLabel={t("audience.builder.removeFilter")}
              onRemove={readOnly ? undefined : () => removeRow(r.id)}
              first={unseen ? (
                <span className="block truncate px-2 text-label text-secondary">
                  {t(r.key.startsWith("attr:") ? "audience.builder.goneField" : "audience.builder.unseenField")}
                </span>
              ) : (
                <FieldPicker
                  fields={catalog}
                  value={r.key}
                  onChange={(v) => {
                    onPickField(r.id, v);
                    setFieldOpenFor(null);
                  }}
                  loading={isLoadingFields}
                  open={fieldOpenFor === r.id ? true : undefined}
                  onOpenChange={(open) => setFieldOpenFor(open ? r.id : null)}
                />
              )}
              second={
                unseen ? (
                  <span className="min-w-0 flex-1 px-2 text-hint text-tertiary">{readOnly ? null : t("audience.builder.unseenKept")}</span>
                ) : field && r.op ? (
                  <>
                    <div className={cn("shrink-0", operatorWordKey(r.op, field.key) === "under_person" ? "w-30" : "w-24")}>
                      <CompactSelect
                        ariaLabel={t("audience.builder.operator")}
                        options={field.operators.map((o) => ({ value: o, label: t(`audience.operators.${operatorWordKey(o, field.key)}`) }))}
                        value={r.op}
                        triggerLabel={
                          r.op === "in_subtree" && field.valueSource !== "people"
                            ? t("audience.builder.subUnitsShort")
                            : t(`audience.operatorWords.${operatorWordKey(r.op, field.key)}`)
                        }
                        onChange={(v) => onPickOp(r.id, v as AudienceOperator)}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <ValueCell
                        field={field}
                        dto={fields?.find((f) => f.id === field.key) ?? null}
                        row={r}
                        extra={extraOptions?.[field.key]}
                        onPatch={(changes) => patch(r.id, changes)}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-24 shrink-0">
                      <PendingPick placeholder={t("audience.operatorWords.eq")} ariaLabel={t("audience.builder.operator")} onPress={openField} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <PendingPick placeholder={t("audience.builder.selectValue")} ariaLabel={t("audience.builder.value")} onPress={openField} />
                    </div>
                  </>
                )
              }
            />
          </React.Fragment>
        );
      })}

      {((allComplete && !readOnly) || aside) && (
        <div className="flex min-h-[26px] items-center justify-between gap-3 py-1">
          {allComplete && !readOnly ? <AddConditionButton onClick={addRow}>{t("audience.builder.addCondition")}</AddConditionButton> : <span />}
          {aside}
        </div>
      )}
    </div>
  );

  if (popover) {
    // The list scrolls, the foot stays — the one place a divider stays.
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        {list}
        <div className="flex flex-none flex-wrap items-center gap-x-4 gap-y-2 border-t border-divider px-3 py-2.5">
          {checkboxes}
          {actions}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {list}
      {hasCheckboxes && <div className="flex flex-wrap items-center gap-x-4 gap-y-2">{checkboxes}</div>}
    </div>
  );
};

const FootCheckbox: React.FC<{ checked: boolean; onChange: (next: boolean) => void; label: string }> = ({
  checked,
  onChange,
  label,
}) => (
  <label className="flex cursor-pointer items-center gap-2 text-hint text-secondary">
    <Checkbox checked={checked} onCheckedChange={(c) => onChange(c === true)} />
    {label}
  </label>
);

// ---- the value of a condition ---------------------------------------------

const ValueCell: React.FC<{
  field: AudienceField;
  dto: FieldDTO | null;
  row: Row;
  extra?: AudienceOption[];
  onPatch: (changes: Partial<Row>) => void;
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
  row: Row;
  onPatch: (changes: Partial<Row>) => void;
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

// ---- the field of a condition: searchable and grouped ------------------

/**
 * Fifty-odd fields do not fit a plain list: the shared combobox, the field its own search, the usual fields first and
 * then every other A–Z.
 */
const FieldPicker: React.FC<{
  fields: AudienceField[];
  value: string;
  onChange: (key: string) => void;
  loading: boolean;
  open?: boolean;
  onOpenChange: (open: boolean) => void;
}> = ({ fields, value, onChange, loading, open, onOpenChange }) => {
  const t = useTranslations("access");
  const { mostUsed, rest } = fieldsByUse(fields);
  const options = [
    ...mostUsed.map((f) => ({ value: f.key, label: f.label, keywords: f.key, group: t("audience.builder.fieldGroups.mostUsed") })),
    ...rest.map((f) => ({ value: f.key, label: f.label, keywords: f.key, group: t("audience.builder.fieldGroups.all") })),
  ];

  // The field is the search — no search row inside the list.
  return (
    <Combobox
      size="sm"
      options={options}
      value={value || null}
      onChange={(key) => {
        if (key) onChange(key);
      }}
      clearable={false}
      groupDividers
      aria-label={t("audience.builder.field")}
      placeholder={loading ? t("audience.builder.loadingFields") : t("audience.builder.selectField")}
      emptyLabel={fields.length === 0 ? t("audience.builder.noFields") : undefined}
      disabled={loading}
      className="w-full"
      listClassName="min-w-64"
      open={open}
      onOpenChange={onOpenChange}
    />
  );
};
