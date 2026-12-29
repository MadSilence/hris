import { currentPeriod, currentPeriods, leftAfterRequest, leftOf, requestPeriods, type PeriodScreen } from "./balances";

const TODAY = "2026-06-15";
const SCREENS: PeriodScreen[] = ["panel", "home", "history", "request"];
const period = (id: string, periodStart: string, periodEnd: string | null, policyId = "p1") =>
  ({ id, policyId, assignmentId: `a-${policyId}`, periodStart, periodEnd });

const past = period("past", "2025-01-01", "2025-12-31");
const year = period("year", "2026-01-01", "2026-12-31");
const spring = period("spring", "2026-04-01", "2027-03-31");
const next = period("next", "2027-01-01", "2027-12-31");
const later = period("later", "2028-01-01", null);

const shown = (periods: ReturnType<typeof period>[]) =>
  Object.fromEntries(SCREENS.map((screen) => [screen, currentPeriod(periods, TODAY, screen)?.id]));

describe("the current period of a policy", () => {
  it("is the one that holds today, on every screen", () => {
    const all = { panel: "year", home: "year", history: "year", request: "year" };
    expect(shown([past, year, next])).toEqual(all);
    expect(shown([next, year, past])).toEqual(all);
  });

  it("differs by screen when two hold today", () => {
    expect(shown([year, spring])).toEqual({ panel: "spring", home: "year", history: "year", request: "year" });
    expect(shown([spring, year])).toEqual({ panel: "spring", home: "spring", history: "spring", request: "year" });
  });

  it("is the latest when none holds today, and the next to start where days are asked for", () => {
    expect(shown([past, later, next])).toEqual({ panel: "later", home: "later", history: "later", request: "next" });
    expect(shown([past])).toEqual({ panel: "past", home: "past", history: "past", request: undefined });
  });

  it("counts the first and the last day of a period in", () => {
    for (const edge of [period("edge", TODAY, null), period("edge", "2026-01-01", TODAY)]) {
      expect(shown([edge, later])).toEqual({ panel: "edge", home: "edge", history: "edge", request: "edge" });
    }
  });

  it("is absent without periods", () => {
    expect(currentPeriod([], TODAY, "panel")).toBeUndefined();
  });
});

describe("the current periods of a person", () => {
  const sick = period("sick", "2026-01-01", "2026-12-31", "p2");

  it("keeps the order of the policies", () => {
    expect(currentPeriods([past, sick, year], TODAY, "home").map((one) => one.id)).toEqual(["year", "sick"]);
  });

  it("offers a request the earliest period of each assignment, and nothing where all are over", () => {
    const over = period("over", "2025-01-01", "2025-12-31", "p3");
    const soon = period("soon", "2026-05-01", null, "p2");
    expect(requestPeriods([next, soon, over, past, year], TODAY).map((one) => one.id)).toEqual(["year", "soon"]);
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
