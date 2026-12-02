"use client";

import { useCallback } from "react";
import { useDisplayLocale } from "@/lib/date";
import { formatMoney, formatPercent, hiddenMoney, HIDDEN_PERCENT, type MoneyValue } from "../lib/money";
import { useAmountsHidden } from "./HideAmounts";

/**
 * The page's money writer, aware of Hide amounts: `money(value)` is "€4,200" or "€ ••••", `percent(10.5)` is "10.5%"
 * or "••%". Every amount on a Salary screen goes through it, so nothing slips past the switch.
 */
export const useMoney = () => {
  const locale = useDisplayLocale();
  const hidden = useAmountsHidden();
  const money = useCallback(
    (value: MoneyValue | null | undefined, options?: { signed?: boolean; cents?: boolean; reveal?: boolean }): string => {
      if (!value) return "";
      if (hidden && !options?.reveal) {
        const sign = options?.signed ? (value.amount > 0 ? "+" : value.amount < 0 ? "−" : undefined) : undefined;
        return hiddenMoney(value.currency, { locale, sign });
      }
      return formatMoney(value, { locale, signed: options?.signed, cents: options?.cents });
    },
    [hidden, locale],
  );
  const percent = useCallback(
    (value: number | null | undefined): string => (value == null ? "" : hidden ? HIDDEN_PERCENT : formatPercent(value, locale)),
    [hidden, locale],
  );
  return { money, percent, hidden, locale };
};
