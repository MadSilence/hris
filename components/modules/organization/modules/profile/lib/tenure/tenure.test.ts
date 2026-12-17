import { translatorFor } from "@/test/nextIntl";
import { durationOf, tenureOf } from "./tenure";

type Translator = Parameters<typeof tenureOf>[0];

/** "With us" in the person header never rounds up. */
describe("tenureOf", () => {
  const t = translatorFor("organization") as unknown as Translator;
  const today = new Date(2026, 10, 19);

  it("says Joined today on the first day, not a week", () => {
    expect(tenureOf(t, "2026-11-19", today)).toBe("Joined today");
  });

  it("counts days under a week, then whole weeks", () => {
    expect(tenureOf(t, "2026-11-18", today)).toBe("1 day");
    expect(tenureOf(t, "2026-11-13", today)).toBe("6 days");
    expect(tenureOf(t, "2026-11-12", today)).toBe("1 week");
    expect(tenureOf(t, "2026-10-30", today)).toBe("2 weeks");
  });

  it("has nothing before the first day", () => {
    expect(tenureOf(t, "2026-11-20", today)).toBeNull();
  });

  it("stops at the last day of someone who has left", () => {
    expect(tenureOf(t, "2015-06-14", today, "2018-09-06")).toBe("3y 2m");
  });
});

/** A date's bracket and the header's "With us" read the same: years and months, months alone under a year. */
describe("durationOf", () => {
  const t = translatorFor("organization") as unknown as Translator;
  const today = new Date(2026, 10, 19);

  it("says years and months, the months alone under a year, the years alone on the day", () => {
    expect(durationOf(t, "2023-06-12", today)).toBe("3y 5m");
    expect(durationOf(t, "2026-06-12", today)).toBe("5m");
    expect(durationOf(t, "2024-11-19", today)).toBe("2y");
  });

  it("has nothing under a month or before the start", () => {
    expect(durationOf(t, "2026-11-01", today)).toBeNull();
    expect(durationOf(t, "2027-01-01", today)).toBeNull();
  });

  it("counts a leaver's span to the last day", () => {
    expect(durationOf(t, "2015-06-14", today, "2018-09-06")).toBe("3y 2m");
  });
});
