import { startsAhead } from "./ProcessesWidget";

describe("ProcessesWidget — when a row says \"starts\"", () => {
  const today = "2026-12-02";

  it("says it for a preboarding whose first day is ahead", () => {
    expect(startsAhead({ type: "PREBOARDING", anchorDate: "2026-12-14" }, today)).toBe(true);
  });

  // Walk 2026-12-02: "Offboarding · starts 18 Dec" for an offboarding whose last day was 18 Dec.
  it("never says it for an offboarding, whose date is the last day", () => {
    expect(startsAhead({ type: "OFFBOARDING", anchorDate: "2026-12-18" }, today)).toBe(false);
  });

  it("does not say it once the day has come", () => {
    expect(startsAhead({ type: "PREBOARDING", anchorDate: today }, today)).toBe(false);
  });
});
