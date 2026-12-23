import { busySpells } from "./busyDays";

const day = (date: string, extra = {}) =>
  ({ date, name: "Year-end close", note: null, stops: false, closed: false, away: 2, group: "Design", ...extra });

describe("busySpells", () => {
  it("joins days that follow each other, also over a month's end, and keeps gaps apart", () => {
    expect(busySpells([day("2026-12-01"), day("2026-11-30"), day("2026-12-04")])[0].spans).toEqual([
      { start: "2026-11-30", end: "2026-12-01" },
      { start: "2026-12-04", end: "2026-12-04" },
    ]);
  });

  it("says the number of people away that is true on every day", () => {
    expect(busySpells([day("2026-12-01", { away: 3 }), day("2026-12-02")])[0].away).toBe(2);
  });

  it("puts what stops the request first", () => {
    const spells = busySpells([day("2026-12-01"), day("2026-12-02", { name: "Closed", stops: true, closed: true })]);
    expect(spells.map((s) => s.name)).toEqual(["Closed", "Year-end close"]);
  });
});
