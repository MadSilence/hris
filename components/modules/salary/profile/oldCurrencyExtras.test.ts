import type { SalaryExtraDTO } from "@/models/salary";
import { dayBefore, endBefore, extrasInOtherCurrencyOn } from "./oldCurrencyExtras";

const extra = (over: Partial<SalaryExtraDTO>): SalaryExtraDTO => ({
  id: over.name ?? "x",
  name: "x",
  detail: null,
  kind: "ALLOWANCE",
  frequency: "MONTH",
  amount: 120,
  currency: "EUR",
  percent: null,
  percentOf: null,
  from: "2026-01-01",
  until: null,
  yearly: null,
  nextPayment: null,
  lastPaid: null,
  paid: false,
  version: 3,
  ...over,
});

describe("the extras in the way of a new currency", () => {
  const move = "2027-04-01";

  it("are the amount extras in another currency still paid on the date", () => {
    const list = [
      extra({ name: "Lunch" }),
      extra({ name: "Ends before", until: "2027-03-31" }),
      extra({ name: "Ends on the day", until: move }),
      extra({ name: "Once before", frequency: "ONCE", from: "2027-03-31" }),
      extra({ name: "Once after", frequency: "ONCE", from: "2027-04-03" }),
      extra({ name: "Already GBP", currency: "GBP" }),
      extra({ name: "Bonus", amount: null, currency: null, percent: 10, percentOf: "YEARLY" }),
    ];
    expect(extrasInOtherCurrencyOn(list, "GBP", move).map((e) => e.name)).toEqual(["Lunch", "Ends on the day", "Once after"]);
  });

  it("ends a running one the day before, and removes one that would only start on the date or later", () => {
    expect(dayBefore("2027-03-01")).toBe("2027-02-28");
    const ended = endBefore(extra({ name: "Lunch" }), move);
    expect(ended).toEqual({ kind: "end", write: expect.objectContaining({ until: "2027-03-31", version: 3, currency: "EUR" }) });
    expect(endBefore(extra({ name: "Later", from: "2027-05-01" }), move)).toEqual({ kind: "remove" });
    expect(endBefore(extra({ name: "Once", frequency: "ONCE", from: "2027-04-03" }), move)).toEqual({ kind: "remove" });
  });
});
