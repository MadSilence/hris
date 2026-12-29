"use client";

import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { useDisplayLocale } from "@/lib/date";
import { formatMoney, formatPercent, hiddenMoney, HIDDEN_PERCENT, type MoneyValue } from "../lib/money";
import type { SalaryBasis } from "@/models/salary";
import { useAmountsHidden } from "./HideAmounts";

/**
 * The page's money writer, aware of Hide amounts: `money(value)` is "€4,200" (whole; `cents` for the exact figure) or "€ ••••", `percent(10.5)` is "10.5%"
 * or "••%". Every amount on a Salary screen goes through it, so nothing slips past the switch.
 */
export const useMoney = () => {
  const t = useTranslations("salary");
  const locale = useDisplayLocale();
  const hidden = useAmountsHidden();
  const money = useCallback(
    (value: MoneyValue | null | undefined, options?: { signed?: boolean; cents?: boolean; reveal?: boolean }): string => {
      if (!value) return "";
      if (hidden && !options?.reveal) return hiddenMoney(value.currency, { locale });
      return formatMoney(value, { locale, signed: options?.signed, cents: options?.cents });
    },
    [hidden, locale],
  );
  /** A salary as it is agreed: an hourly rate keeps its cents and says "an hour", a monthly amount is whole. */
  const salary = useCallback(
    (value: MoneyValue & { basis: SalaryBasis }): string =>
      value.basis === "HOUR" ? t("perAmount.HOUR", { amount: money(value, { cents: true }) }) : money(value),
    [money, t],
  );
  const percent = useCallback(
    (value: number | null | undefined): string => (value == null ? "" : hidden ? HIDDEN_PERCENT : formatPercent(value, locale)),
    [hidden, locale],
  );
  return { money, salary, percent, hidden, locale };
};
