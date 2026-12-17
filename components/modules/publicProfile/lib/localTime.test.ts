import { clockOffset, offsetLine } from "./localTime";

const words = {
  same: () => "Same time as you",
  ahead: (hours: string) => `${hours} h ahead of you`,
  behind: (hours: string) => `${hours} h behind you`,
  withHours: (offset: string, from: string, to: string) => `${offset} · works ${from}–${to}`,
};
const line = (minutes: number | null, hours: { from: string; to: string } | null = null) =>
  offsetLine(words, minutes, hours, (n) => String(n), (hhmm) => hhmm);

describe("the line under the person's local time", () => {
  it("says the same time when the clocks agree, or nothing is known", () => {
    expect(line(0)).toBe("Same time as you");
    expect(line(null)).toBe("Same time as you");
  });

  it("says how many hours ahead or behind", () => {
    expect(line(60)).toBe("1 h ahead of you");
    expect(line(-180)).toBe("3 h behind you");
  });

  it("keeps a zone's half and quarter hours", () => {
    expect(clockOffset(330)).toEqual({ kind: "ahead", hours: 5.5 });
    expect(clockOffset(-345)).toEqual({ kind: "behind", hours: 5.75 });
  });

  it("adds the working hours when the person has them", () => {
    expect(line(60, { from: "09:00", to: "17:30" })).toBe("1 h ahead of you · works 09:00–17:30");
    expect(line(0, { from: "08:00", to: "16:00" })).toBe("Same time as you · works 08:00–16:00");
  });
});
