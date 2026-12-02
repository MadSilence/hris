import { bandTitle, filterChipsShown, type CommonTranslator } from "./grouping";
import { translatorFor } from "@/test/nextIntl";

const t = translatorFor("common") as unknown as CommonTranslator;

describe("filterChipsShown — the shared chip-count rule", () => {
  it("gives the line's room to the chips when nothing else stands there", () => {
    expect(filterChipsShown(3, { grouped: false })).toBe(3);
  });

  it("takes one chip's place for a picked Group pill and one for the calendar's person", () => {
    expect(filterChipsShown(3, { grouped: true })).toBe(2);
    expect(filterChipsShown(1, { grouped: true, person: true })).toBe(0);
  });
});

describe("bandTitle", () => {
  it("names the no-value band after its dimension, and an unnamed one Untitled", () => {
    expect(bandTitle(t, "TEAM", null, null)).toBe("No team");
    expect(bandTitle(t, "DEPARTMENT", "d1", "  ")).toBe("Untitled");
    expect(bandTitle(t, "OFFICE", "o1", "Vilnius")).toBe("Vilnius");
  });
});
