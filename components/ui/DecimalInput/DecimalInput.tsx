"use client";

import * as React from "react";
import { Input, type InputProps } from "@/components/desact/input";
import { useDisplayLocale } from "@/lib/date";
import { decimalSeparatorOf, readDecimal } from "./readDecimal";

type Props = Omit<InputProps, "type" | "value" | "onChange"> & {
  /** The stored form, "1200.5"; empty when there is none. */
  value: string;
  onValueChange: (value: string) => void;
};

/** A number field written the page's way: shows what was typed, hands up the stored form. */
export const DecimalInput = React.forwardRef<HTMLInputElement, Props>(({ value, onValueChange, ...props }, ref) => {
  const separator = decimalSeparatorOf(useDisplayLocale());
  const shown = (stored: string) => (separator === "," ? stored.replace(".", ",") : stored);
  const [text, setText] = React.useState(() => shown(value));
  // A value replaced from outside (Cancel, a reload) is shown afresh; the person's own typing is left alone.
  if (readDecimal(text, separator) !== value && text !== value) {
    setText(shown(value));
  }
  return (
    <Input
      ref={ref}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      value={text}
      onChange={(e) => {
        setText(e.currentTarget.value);
        onValueChange(readDecimal(e.currentTarget.value, separator));
      }}
      {...props}
    />
  );
});
DecimalInput.displayName = "DecimalInput";

const asNumber = (stored: string): number | null => {
  if (stored.trim() === "") return null;
  const n = Number(stored);
  return Number.isNaN(n) ? null : n;
};

type NumberProps = Omit<InputProps, "type" | "value" | "onChange"> & {
  value: number | null;
  /** Null while the field is empty or holds what is not a number yet ("1,"). */
  onValueChange: (value: number | null) => void;
};

/**
 * {@link DecimalInput} for a value kept as a number. The text is kept here: a number cannot hold "1," or "1,0" on the
 * way to "1,05", and handing it back would wipe what is being typed.
 */
export const DecimalNumberInput = React.forwardRef<HTMLInputElement, NumberProps>(({ value, onValueChange, ...props }, ref) => {
  const [stored, setStored] = React.useState(() => (value == null ? "" : String(value)));
  if (asNumber(stored) !== value) {
    setStored(value == null ? "" : String(value));
  }
  return (
    <DecimalInput
      ref={ref}
      value={stored}
      onValueChange={(next) => {
        setStored(next);
        onValueChange(asNumber(next));
      }}
      {...props}
    />
  );
});
DecimalNumberInput.displayName = "DecimalNumberInput";
