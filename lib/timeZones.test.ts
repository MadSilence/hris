import { currentZoneName, offsetOf, timeZoneChoices, timeZoneLabel } from "@/lib/timeZones";

const listed = (keep?: string) => timeZoneChoices(keep).filter((c) => !c.searchOnly);
const found = (typed: string) =>
  timeZoneChoices()
    .filter((c) => `${c.label} ${c.keywords}`.toLowerCase().includes(typed))
    .map((c) => c.zone);

describe("timeZoneChoices", () => {
  it("writes a zone as its city, then the offset", () => {
    const warsaw = timeZoneChoices().find((c) => c.zone === "Europe/Warsaw");

    // The label carries the offset; the value stays a real zone so daylight saving keeps working.
    expect(warsaw?.label).toMatch(/^Warsaw, UTC[+-]\d{2}:\d{2}$/);
    expect(warsaw?.zone).toBe("Europe/Warsaw");
  });

  it("does not write UTC twice", () => {
    expect(timeZoneChoices("UTC").find((c) => c.zone === "UTC")?.label).toBe("UTC");
  });

  it("is short enough to read", () => {
    // The whole point: `Intl.supportedValuesOf("timeZone")` answers with about four hundred.
    expect(listed().length).toBeLessThan(60);
  });

  it("finds every zone once something is typed", () => {
    expect(found("vilnius")).toEqual(["Europe/Vilnius"]);
    const all = new Set(timeZoneChoices().map((c) => c.zone));
    expect(Intl.supportedValuesOf("timeZone").map(currentZoneName).filter((zone) => !all.has(zone))).toEqual([]);
  });

  it("lists a renamed city once, under today's name, and finds it by the old one", () => {
    expect(found("calcutta")).toEqual(["Asia/Kolkata"]);
    expect(found("kiev")).toEqual(["Europe/Kyiv"]);
    expect(timeZoneChoices().some((c) => c.zone === "Europe/Kiev")).toBe(false);
  });

  it("names a zone the way its option does", () => {
    expect(timeZoneLabel("Europe/Vilnius")).toBe(timeZoneChoices().find((c) => c.zone === "Europe/Vilnius")?.label);
  });

  it("runs west to east", () => {
    const offsets = timeZoneChoices().map((c) => c.offsetMinutes);

    expect([...offsets].sort((a, b) => a - b)).toEqual(offsets);
  });

  it("never loses a zone the person already has", () => {
    // A setting that quietly drops the value it is showing is worse than one that offers too much.
    expect(listed("Asia/Almaty").some((c) => c.zone === "Asia/Almaty")).toBe(true);
    expect(listed().some((c) => c.zone === "Asia/Almaty")).toBe(false);
  });

  it("does not list a zone twice when the stored one is already offered", () => {
    expect(timeZoneChoices("Europe/Warsaw").filter((c) => c.zone === "Europe/Warsaw")).toHaveLength(1);
  });

  it("finds a zone by city, by region and by offset", () => {
    const tokyo = timeZoneChoices().find((c) => c.zone === "Asia/Tokyo");
    const haystack = `${tokyo?.label} ${tokyo?.keywords}`.toLowerCase();

    for (const typed of ["tokyo", "asia", "+09", "0900"]) {
      expect(haystack).toContain(typed);
    }
  });
});

describe("offsetOf", () => {
  it("writes zero as +00:00 rather than the bare GMT Intl gives", () => {
    expect(offsetOf("UTC")).toEqual({ text: "+00:00", minutes: 0 });
  });

  it("keeps a half-hour offset", () => {
    expect(offsetOf("Asia/Kolkata")).toEqual({ text: "+05:30", minutes: 330 });
  });

  it("signs a western offset", () => {
    const newYork = offsetOf("America/New_York");

    expect(newYork.minutes).toBeLessThan(0);
    expect(newYork.text).toMatch(/^-0[45]:00$/);
  });

  it("answers UTC for a zone that does not exist rather than throwing", () => {
    expect(offsetOf("Nowhere/Invented")).toEqual({ text: "+00:00", minutes: 0 });
  });
});
