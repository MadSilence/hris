import { middleCutParts } from "./middleCut";

describe("middleCutParts", () => {
  it("keeps the ending of a long name apart from its start", () => {
    expect(middleCutParts("Employment contract – Anna Smith final v3.pdf")).toEqual({
      head: "Employment contract – Anna Smith ",
      tail: "final v3.pdf",
    });
  });

  it("leaves a short name whole", () => {
    expect(middleCutParts("Passport.pdf")).toEqual({ head: "Passport.pdf", tail: "" });
  });

  it("never splits a character made of two code units", () => {
    const { tail } = middleCutParts(`${"a".repeat(30)}😀bcdefghijkl`);
    expect(tail).toBe("😀bcdefghijkl".slice(-13));
    expect(Array.from(tail)).toHaveLength(12);
  });
});
