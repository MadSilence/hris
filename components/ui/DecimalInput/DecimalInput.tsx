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
