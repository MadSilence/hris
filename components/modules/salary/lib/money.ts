import { displayLocale } from "@/lib/date";

/**
 * How Salary writes money (its word rules): each amount in its own currency, never converted; whole units, rounded,
 * wherever amounts stand side by side ("€6,691" beside "€4,200" in a column); `cents` keeps them where parts must add
 * up to a sum — an opened row's lines and its To be paid, a rate, an amount echoed back as typed ("€24.25"). A code
 * Intl has no sign for is written as its code ("MDL 85,000"). Hidden, an amount keeps its currency and loses its
 * figures and its sign ("€ ••••").
 */
export type MoneyValue = { amount: number; currency: string };

const DOTS = "••••";

const formatter = (currency: string, locale: string | undefined, fraction: number, signed: boolean) =>
  new Intl.NumberFormat(locale ?? displayLocale(), {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: fraction,
    maximumFractionDigits: fraction,
    signDisplay: signed ? "exceptZero" : "auto",
  });

/** "€4,200", "€6,691"; with `cents` "€24.25"; `signed` writes "+€97" and "−€420" (a real minus sign, as the boards). */
export const formatMoney = (
  value: MoneyValue,
  options?: { locale?: string; signed?: boolean; cents?: boolean },
): string => {
  const whole = Math.abs(value.amount - Math.round(value.amount)) < 0.005;
  const fraction = options?.cents && !whole ? 2 : 0;
  // Away from zero on a half, both ways (Math.round takes −0.5 up), and never a "−€0".
  const amount = fraction ? value.amount : Math.sign(value.amount) * Math.round(Math.abs(value.amount)) || 0;
  try {
    return formatter(value.currency, options?.locale, fraction, Boolean(options?.signed)).format(amount).replace("-", "−");
  } catch {
    // A code Intl does not know still prints, rather than taking the whole card down.
    const sign = options?.signed && amount > 0 ? "+" : amount < 0 ? "−" : "";
    return `${sign}${value.currency} ${Math.abs(amount).toFixed(fraction)}`;
  }
};

/** The currency's sign as an amount carries it: "€", "$", "MDL". */
export const currencySign = (currency: string, locale?: string): string => {
  try {
    const parts = formatter(currency, locale, 0, false).formatToParts(0);
    return parts.find((p) => p.type === "currency")?.value ?? currency;
  } catch {
    return currency;
  }
};

/** An amount while amounts are hidden: "€ ••••" — no sign, its colour says added or taken off. */
export const hiddenMoney = (currency: string, options?: { locale?: string }): string =>
  `${currencySign(currency, options?.locale)} ${DOTS}`;

/** A percentage while amounts are hidden: "••%". */
export const HIDDEN_PERCENT = "••%";

/** One decimal at most, none when whole: 10.5 → "10.5%", 7 → "7%". The sign is the caller's (an arrow, a "+"). */
export const formatPercent = (percent: number, locale?: string): string =>
  `${new Intl.NumberFormat(locale ?? displayLocale(), { maximumFractionDigits: 1 }).format(Math.abs(percent))}%`;

/** An axis label: "€3k", "€3.5k", "€27". */
export const formatAxisMoney = (amount: number, currency: string, locale?: string, fractionDigits = 1): string => {
  try {
    const text = new Intl.NumberFormat(locale ?? displayLocale(), {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      notation: "compact",
      maximumFractionDigits: fractionDigits,
    }).format(amount);
    // The boards write a lower-case "k" (€3.5k); Intl's English writes "K".
    return text.replace(/(\d)K\b/, "$1k");
  } catch {
    return `${currency} ${amount}`;
  }
};

/**
 * The labels of an axis's steps: one decimal in the compact form, more only where two steps would read the same
 * (€2,750 and €2,800 are both "€2.8k").
 */
export const formatAxisMoneyTicks = (ticks: number[], currency: string, locale?: string): string[] => {
  let labels = ticks.map((v) => formatAxisMoney(v, currency, locale));
  for (let digits = 2; digits <= 3 && new Set(labels).size < labels.length; digits++) {
    labels = ticks.map((v) => formatAxisMoney(v, currency, locale, digits));
  }
  return labels;
};

/** Minutes as the boards write hours: 3555 → "59:15", 240 → "4:00". */
export const formatHours = (minutes: number): string => {
  const total = Math.round(minutes);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${h}:${String(m).padStart(2, "0")}`;
};

/** Sums per currency — never across two. */
export const sumByCurrency = (values: MoneyValue[]): MoneyValue[] => {
  const totals = new Map<string, number>();
  for (const v of values) totals.set(v.currency, (totals.get(v.currency) ?? 0) + v.amount);
  return Array.from(totals, ([currency, amount]) => ({ currency, amount }));
};
