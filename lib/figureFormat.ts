"use client";

import { useMemo } from "react";
import { useDisplayLocale } from "@/lib/date";

/** What a figure counts. */
export type FigureUnit = "number" | "percent" | "money";

export type NumberFormatter = {
  /** A figure as written in an answer or on a chart: grouped, a percent with its sign, money compact in its currency. */
  value: (n: number, unit: FigureUnit, currency?: string) => string;
  /** A change, always signed: "+22", "−1.2". */
  delta: (n: number) => string;
  /** A share of the whole, as "64%". */
  share: (part: number, whole: number) => string;
  /** A percent figure rounded to a whole one, as a share column writes it: 12.7 → "13%". */
  wholePercent: (n: number) => string;
};

const MINUS = "−";

export const numberFormatter = (locale: string | undefined): NumberFormatter => {
  const plain = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
  const whole = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
  const money = new Map<string, Intl.NumberFormat>();
  const moneyOf = (currency: string) => {
    let f = money.get(currency);
    if (!f) {
      f = new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        notation: "compact",
        maximumFractionDigits: 1,
      });
      money.set(currency, f);
    }
    return f;
  };
  return {
    value: (n, unit, currency) => {
      if (unit === "percent") return percent.format(n / 100);
      if (unit === "money" && currency) {
        try {
          return moneyOf(currency).format(n);
        } catch {
          return `${currency} ${plain.format(n)}`;
        }
      }
      return plain.format(n);
    },
    delta: (n) => (n > 0 ? `+${plain.format(n)}` : n < 0 ? `${MINUS}${plain.format(Math.abs(n))}` : plain.format(0)),
    share: (part, total) => whole.format(total === 0 ? 0 : part / total),
    wholePercent: (n) => whole.format(n / 100),
  };
};

export const useNumberFormat = (): NumberFormatter => {
  const locale = useDisplayLocale();
  return useMemo(() => numberFormatter(locale), [locale]);
};
