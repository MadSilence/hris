"use client";

import { useTranslations } from "next-intl";
import { useState, type FC } from "react";
import { useFieldDescription } from "@/components/desact/field-error";

import { dateToISO, isoToDate, isoToday, localToday, useDateFormatter, useDateParser, useShortDates } from "@/lib/date";
import { Calendar } from "@/components/desact/calendar";
import { CalendarField } from "./CalendarField";

export { dateToISO, isoToDate } from "@/lib/date";

export const isValidISO = (iso: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(iso) && !Number.isNaN(isoToDate(iso).getTime());

type Props = {
  /** `yyyy-MM-dd`, or "" for no date — the same string an `<input type="date">` carried. */
  value: string;
  /** Called with a new ISO string, or "" when the date is cleared. */
  onChange: (value: string) => void;
  id?: string;
  disabled?: boolean;
  placeholder?: string;
  /** Inclusive ISO bounds; days outside them cannot be picked. */
  min?: string;
  max?: string;
  /** Set false where the field is required and an empty value makes no sense. */
  clearable?: boolean;
  invalid?: boolean;
  ariaLabel?: string;
  /** Shows the date with its weekday: "Mon, 30 Nov". */
  withWeekday?: boolean;
  /** Today reads "Today". */
  sayToday?: boolean;
  className?: string;
};

/** The bounds as one test, for the calendar and for a typed date. */
export const outsideBounds = (min?: string, max?: string) => (day: Date) => {
  const iso = dateToISO(day);
  return Boolean((min && isValidISO(min) && iso < min) || (max && isValidISO(max) && iso > max));
};

/**
 * The app's one date field. **It takes a typed date** in the company's order, and the picker opens from it. A typed
 * date is kept on Enter, on Tab or on leaving the field; one that is not a date goes back to the last value. The value
 * stays an ISO string.
 */
export const DatePicker: FC<Props> = ({
  value,
  onChange,
  id,
  disabled = false,
  placeholder,
  min,
  max,
  clearable = true,
  invalid = false,
  ariaLabel,
  withWeekday = false,
  sayToday = false,
  className,
}) => {
  const t = useTranslations("common");
  const describedBy = useFieldDescription();
  const formatDisplayDate = useDateFormatter();
  const shortDates = useShortDates();
  const parse = useDateParser();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);

  const selected = value && isValidISO(value) ? isoToDate(value) : undefined;
  const isDisabled = outsideBounds(min, max);
  const typedDate = typed !== null ? parse(typed) : null;
  const shown = selected
    ? sayToday && value === isoToday() ? t("values.today") : withWeekday ? shortDates.date(selected, { weekday: true }) : formatDisplayDate(value, { style: "medium" })
    : "";

  const commit = (next: string) => {
    setTyped(null);
    if (next !== value) onChange(next);
  };

  /** What was typed becomes the value when it is a date the field allows; otherwise the last value stays. */
  const settle = () => {
    if (typed === null) return;
    if (typed.trim() === "" && clearable) commit("");
    else if (typedDate && !isDisabled(typedDate)) commit(dateToISO(typedDate));
    else setTyped(null);
  };

  return (
    <CalendarField
      open={open}
      setOpen={setOpen}
      id={id}
      disabled={disabled}
      invalid={invalid}
      ariaLabel={ariaLabel}
      describedBy={describedBy}
      onLeave={settle}
      placeholder={placeholder ?? t("datePicker.pickDate")}
      className={className}
      text={typed ?? shown}
      onType={setTyped}
      settle={settle}
      forget={() => setTyped(null)}
      onClosed={settle}
      onClear={clearable && selected ? () => commit("") : undefined}
      clearLabel={t("datePicker.clearDate")}
    >
      <Calendar
        mode="single"
        selected={typedDate ?? selected}
        defaultMonth={typedDate ?? selected}
        onSelect={(day) => {
          commit(dateToISO(day));
          setOpen(false);
        }}
        isDisabled={min || max ? isDisabled : undefined}
        onToday={isDisabled(localToday()) ? undefined : () => {
          commit(isoToday());
          setOpen(false);
        }}
        onClear={clearable ? () => {
          commit("");
          setOpen(false);
        } : undefined}
      />
    </CalendarField>
  );
};
