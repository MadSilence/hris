import { CARD_H, CARD_H_TWO_LINES, nameWraps, personCardSize } from "./cardSize";

const WIDTHS: Record<string, number> = { "One pixel over the room": 121, "Fits on one line": 119 };

beforeEach(() => {
  jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    // Only what the measure reads: the font it sets and the width it asks for.
    { font: "", measureText: (text: string) => ({ width: WIDTHS[text] ?? 0 }) } as unknown as CanvasRenderingContext2D,
  );
});

/** A name's card is sized by what the card itself leaves for the name, border included. */
describe("personCardSize", () => {
  it("gives a name that wraps inside the card's border the two-line card", () => {
    expect(nameWraps("One pixel over the room")).toBe(true);
    expect(personCardSize("One pixel over the room").h).toBe(CARD_H_TWO_LINES);
  });

  it("keeps a name that fits the one-line card", () => {
    expect(nameWraps("Fits on one line")).toBe(false);
    expect(personCardSize("Fits on one line").h).toBe(CARD_H);
  });
});
