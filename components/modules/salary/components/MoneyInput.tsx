"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CurrencyCode, CurrencyMenu } from "./CurrencyMenu";

/**
 * An amount and its currency in one field (SK04, SK09, SK25): the code with its chevron on the left — the currency
 * menu, opening under the whole field — then the amount. The amount is typed as text and read by {@link parseAmount}.
 * Without `onCurrencyChange` the code is only shown: an extra is paid in the salary's currency (SD9, 2026-12-03).
 */
export function MoneyInput({
  id,
  amount,
  onAmountChange,
  currency,
  onCurrencyChange,
  invalid,
  currencyLabel,
}: {
  id?: string;
  amount: string;
  onAmountChange: (value: string) => void;
  currency: string | null;
  onCurrencyChange?: (code: string) => void;
  invalid?: boolean;
  /** The trigger's accessible name ("Currency"). */
  currencyLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const field = (trigger: ReactNode) => (
    <div
      className={cn(
        "flex h-9 w-full items-center gap-2.5 rounded-control border border-field bg-card px-3 text-body",
        "transition-[border-color,box-shadow] duration-(--duration-hover) hover:border-field-hover",
        "focus-within:border-accent focus-within:shadow-focus",
        invalid && "border-danger hover:border-danger",
      )}
    >
      {trigger}
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        value={amount}
        aria-invalid={invalid || undefined}
        onChange={(e) => onAmountChange(e.currentTarget.value)}
        className="h-full min-w-0 flex-1 bg-transparent text-primary tabular-nums outline-none"
      />
    </div>
  );
  if (!onCurrencyChange) {
    return field(
      <span aria-label={currencyLabel} className="flex h-full items-center text-secondary">
        {currency}
      </span>,
    );
  }
  return (
    <CurrencyMenu
      value={currency}
      onChange={onCurrencyChange}
      open={open}
      onOpenChange={setOpen}
      trigger={
        <button type="button" aria-label={currencyLabel} className="flex h-full items-center outline-none focus-visible:underline">
          <CurrencyCode code={currency} />
        </button>
      }
      renderField={field}
    />
  );
}

/**
 * A typed amount as a number: grouping commas and spaces dropped, a comma read as the decimal point when it is the only
 * separator ("4 500,50"). Null when it is not a positive amount with at most two decimals.
 */
export const parseAmount = (text: string): number | null => {
  let s = text.replace(/[\s  ']/g, "");
  if (s.includes(",") && !s.includes(".")) {
    const parts = s.split(",");
    s = parts.length === 2 && parts[1].length <= 2 ? `${parts[0]}.${parts[1]}` : parts.join("");
  } else {
    s = s.replace(/,/g, "");
  }
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const n = Number(s);
  return n > 0 ? n : null;
};
