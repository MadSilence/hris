import { useMemo } from "react";
import { displayLocale, useDisplayLanguage } from "@/lib/date";

/**
 * Day amounts as people write them, in the page's language: whole days without a decimal point ("8", not "8.0"),
 * parts of a day with up to two places ("7.5", "0,25" on a Russian page — the refusals write them the same way),
 * below zero with a real minus sign ("−3"), never a hyphen. Pass `language` during render (`useDayAmount()`); without
 * it the application's language is guessed, which a server render does not have.
 */
export const formatDayAmount = (value: number, language?: string): string => {
  const text = new Intl.NumberFormat(displayLocale(language), { maximumFractionDigits: 2, useGrouping: false }).format(value);
  return text.replace(/^-/, "−");
};

/**
 * The arguments of the plural messages `timeOff.amount.days` and `timeOff.amount.hours`: the plural is chosen by
 * `count`, the number is written by `formatDayAmount` — `t("amount.days", dayAmountArgs(7.5))` → "7.5 days",
 * `dayAmountArgs(1)` → "1 day". A caller in another namespace reads the message from a `timeOff` translator.
 */
export const dayAmountArgs = (value: number, language?: string): { count: number; amount: string } => ({
  count: value,
  amount: formatDayAmount(value, language),
});

/** {@link formatDayAmount} and {@link dayAmountArgs} bound to the page's language. */
export const useDayAmount = () => {
  const language = useDisplayLanguage();
  return useMemo(
    () => ({
      format: (value: number) => formatDayAmount(value, language),
      args: (value: number) => dayAmountArgs(value, language),
    }),
    [language],
  );
};
