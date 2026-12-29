import { minimapCovers } from "./minimapCovers";

const card = { x: 400, y: 200, w: 320, h: 400 };

describe("the minimap over an open card", () => {
  it("covers it on a narrow canvas and not on a wide one", () => {
    expect(minimapCovers(card, { x: 0, y: 0, k: 1 }, { w: 800, h: 700 })).toBe(true);
    expect(minimapCovers(card, { x: 0, y: 0, k: 1 }, { w: 1400, h: 700 })).toBe(false);
  });

  it("follows the pan and the zoom", () => {
    expect(minimapCovers(card, { x: -300, y: 0, k: 1 }, { w: 800, h: 700 })).toBe(false);
    expect(minimapCovers(card, { x: 0, y: 0, k: 0.5 }, { w: 800, h: 700 })).toBe(false);
  });
});
