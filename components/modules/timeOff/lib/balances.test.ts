import { calendarYearOf, currentPeriod, currentPeriods, leftAfterRequest, leftOf, requestPeriods } from "./balances";

const TODAY = "2026-06-15";
const period = (id: string, periodStart: string, periodEnd: string | null, policyId = "p1") =>
  ({ id, policyId, assignmentId: `a-${policyId}`, periodStart, periodEnd });

const past = period("past", "2025-01-01", "2025-12-31");
const year = period("year", "2026-01-01", "2026-12-31");
const spring = period("spring", "2026-04-01", "2027-03-31");
const next = period("next", "2027-01-01", "2027-12-31");
const later = period("later", "2028-01-01", null);

const requested = (periods: ReturnType<typeof period>[]) => requestPeriods(periods, TODAY).map((one) => one.id);

describe("the current period of a policy", () => {
  it("is the one that holds today", () => {
    for (const all of [[past, year, next], [next, year, past]]) {
      expect(currentPeriod(all, TODAY)?.id).toBe("year");
      expect(requested(all)).toEqual(["year"]);
    }
  });

  it("is the later one when two hold today, whatever their order and wherever it is asked", () => {
    const again = { ...spring, assignmentId: "a-given-again" };
    for (const both of [[year, again], [again, year]]) {
      expect(currentPeriod(both, TODAY)?.id).toBe("spring");
      expect(requested(both)).toEqual(["spring"]);
    }
  });

  it("is the latest when none holds today, and the next to start where days are asked for", () => {
    expect(currentPeriod([past, later, next], TODAY)?.id).toBe("later");
    expect(requested([past, later, next])).toEqual(["next"]);
    expect(currentPeriod([past], TODAY)?.id).toBe("past");
    expect(requested([past])).toEqual([]);
  });

  it("counts the first and the last day of a period in", () => {
    for (const edge of [period("edge", TODAY, null), period("edge", "2026-01-01", TODAY)]) {
      expect(currentPeriod([edge, later], TODAY)?.id).toBe("edge");
      expect(requested([edge, later])).toEqual(["edge"]);
    }
  });

  it("is absent without periods", () => {
    expect(currentPeriod([], TODAY)).toBeUndefined();
  });
});

it("names a period by its year when it is one, or when it has no end", () => {
  expect(calendarYearOf(year)).toBe("2026");
  expect(calendarYearOf(later)).toBe("2028");
  expect(calendarYearOf({ periodStart: "2026-04-01", periodEnd: null })).toBe("2026");
  expect(calendarYearOf(spring)).toBeNull();
});

describe("the current periods of a person", () => {
  const sick = period("sick", "2026-01-01", "2026-12-31", "p2");

  it("keeps the order of the policies", () => {
    expect(currentPeriods([past, sick, year], TODAY).map((one) => one.id)).toEqual(["year", "sick"]);
  });
});

describe("a policy somebody switched from", () => {
  const old = { ...year, ended: true, switched: true };
  const now = period("now", "2026-06-01", "2026-12-31", "p3");

  it("is not among the policies they have", () => {
    expect(currentPeriods([old, now], TODAY).map((one) => one.id)).toEqual(["now"]);
  });

  it("stays when it ended by itself: what is left there is still theirs", () => {
    expect(currentPeriods([{ ...old, switched: false }, now], TODAY).map((one) => one.id)).toEqual(["year", "now"]);
  });
});

describe("what is left", () => {
  const balance = { currentBalance: 20, availableBalance: 14 };
  // The number is always sent; without it the screens fall back differently.
  const unsaid = { currentBalance: 20 } as typeof balance;

  it("is the balance less what waits", () => {
    expect(leftOf(balance)).toBe(14);
    expect(leftOf(balance, 5)).toBe(14);
  });

  it("is counted from the request on show when the server does not say", () => {
    expect(leftOf(unsaid, 5)).toBe(15);
    expect(leftOf(unsaid, 0)).toBe(20);
    expect(leftOf(unsaid)).toBeUndefined();
  });

  it("after a request depends on where the request stands", () => {
    expect(leftAfterRequest(balance, 5, { pending: true, answeringCancel: false })).toBe(14);
    expect(leftAfterRequest(balance, 5, { pending: false, answeringCancel: true })).toBe(25);
    expect(leftAfterRequest(balance, 5, { pending: false, answeringCancel: false })).toBe(20);
  });
});
