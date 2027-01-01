import { addDays } from "@/lib/date";
import type { SalaryExtraDTO, SalaryExtraWrite } from "@/models/salary";

/**
 * The amount extras the server refuses a new currency over: in another currency, and still paid on or after the
 * change's date — a one-off falling on it or later, a recurring one not ended before it. The card lists only extras
 * still running today, so a change dated in the past may be refused over one this does not find.
 */
export const extrasInOtherCurrencyOn = (extras: SalaryExtraDTO[], currency: string, date: string): SalaryExtraDTO[] =>
  extras.filter((e) => e.currency !== null && e.currency !== currency && paidOn(e, date));

/** The percentage extras a salary cannot turn hourly over: a share of a monthly salary, still paid from that date on. */
export const percentagesOn = (extras: SalaryExtraDTO[], date: string): SalaryExtraDTO[] =>
  extras.filter((e) => e.percent !== null && paidOn(e, date));

const paidOn = (e: SalaryExtraDTO, date: string): boolean =>
  e.frequency === "ONCE" ? e.from >= date : e.until === null || e.until >= date;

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
          until: addDays(date, -1),
          version: extra.version,
        },
      }
    : { kind: "remove" };
