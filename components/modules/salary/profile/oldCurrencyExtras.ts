import { dateToISO, isoToDate } from "@/lib/date";
import type { SalaryExtraDTO, SalaryExtraWrite } from "@/models/salary";

/** The refusal of a new currency while an amount extra in another is still paid on the change's date. */
export const OLD_CURRENCY_EXTRAS_CODE = "SAL00021";

/**
 * The amount extras the server refuses a new currency over: in another currency, and still paid on or after the
 * change's date — a one-off falling on it or later, a recurring one not ended before it. The card lists only extras
 * still running today, so a change dated in the past may be refused over one this does not find.
 */
export const extrasInOtherCurrencyOn = (extras: SalaryExtraDTO[], currency: string, date: string): SalaryExtraDTO[] =>
  extras.filter(
    (e) =>
      e.currency !== null &&
      e.currency !== currency &&
      (e.frequency === "ONCE" ? e.from >= date : e.until === null || e.until >= date),
  );

export const dayBefore = (iso: string): string => {
  const d = isoToDate(iso);
  d.setDate(d.getDate() - 1);
  return dateToISO(d);
};

/**
 * How an extra is taken out of the way: a recurring one that started before the date ends the day before it; one that
 * would first be paid on the date or later has nothing to keep, and is removed.
 */
export const endBefore = (extra: SalaryExtraDTO, date: string): { kind: "end"; write: SalaryExtraWrite } | { kind: "remove" } =>
  extra.frequency !== "ONCE" && extra.from < date
    ? {
        kind: "end",
        write: {
          name: extra.name,
          detail: extra.detail,
          frequency: extra.frequency,
          amount: extra.amount,
          currency: extra.currency,
          percent: extra.percent,
          percentOf: extra.percentOf,
          from: extra.from,
          until: dayBefore(date),
          version: extra.version,
        },
      }
    : { kind: "remove" };
