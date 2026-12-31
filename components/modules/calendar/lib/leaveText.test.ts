import { alsoAway, pillSuffix } from "@/components/modules/calendar/lib/leaveText";
import type { CompanyCalendarAbsence } from "@/models/calendar";

const leave = (over: Partial<CompanyCalendarAbsence> = {}): CompanyCalendarAbsence => ({
  userId: "u1",
  startDate: "2026-11-16",
  endDate: "2026-11-20",
  status: "APPROVED",
  ...over,
});

describe("what a pill and a card say", () => {
  it("says the length in a month, the dates in a week, and where a long leave ends", () => {
    expect(pillSuffix(leave({ amount: 5, unit: "DAYS" }), "month")).toEqual({ kind: "amount", amount: 5, unit: "DAYS" });
    expect(pillSuffix(leave(), "month")).toEqual({ kind: "none" });
    expect(pillSuffix(leave(), "week")).toEqual({ kind: "dates", start: "2026-11-16", end: "2026-11-20" });
    expect(pillSuffix(leave({ endDate: "2027-01-01", amount: 34, backOn: "2027-01-07" }), "month")).toEqual({ kind: "back", date: "2027-01-07" });
    // No working day near enough to name: the length instead.
    expect(pillSuffix(leave({ endDate: "2027-01-01", amount: 34, unit: "DAYS" }), "month")).toEqual({ kind: "amount", amount: 34, unit: "DAYS" });
  });

  it("reads the request's own dates, not the ones cut to the window", () => {
    expect(
      pillSuffix(leave({ startDate: "2026-11-16", endDate: "2026-11-20", requestEndDate: "2027-01-01", backOn: "2027-01-04" }), "week").kind,
    ).toBe("back");
  });

  it("names who else is away during a request, the reader's own row left out", () => {
    const mine = leave({ startDate: "2026-12-14", endDate: "2026-12-18", status: "PENDING" });
    const names: Record<string, string> = { u2: "Urs Baumann", u3: "Lena Novak" };
    const everyone = [
      mine,
      leave({ userId: "u2", startDate: "2026-12-10", endDate: "2026-12-15" }),
      leave({ userId: "u3", startDate: "2026-12-18", endDate: "2026-12-22" }),
      leave({ userId: "u4", startDate: "2027-01-04", endDate: "2027-01-05" }),
    ];
    expect(alsoAway(mine, everyone, (id) => names[id])).toEqual({ first: "Urs Baumann", others: 1, start: "2026-12-14", end: "2026-12-15" });
    expect(alsoAway(mine, [mine], (id) => names[id])).toBeNull();
  });
});
