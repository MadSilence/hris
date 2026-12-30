import { placeHint, type Box } from "./place";

const view = { width: 1280, height: 800 };
const card = { width: 480, height: 82 };
const target: Box = { left: 40, top: 300, width: 120, height: 36 };

const apart = (a: Box, b: Box) =>
  a.left + a.width <= b.left || b.left + b.width <= a.left || a.top + a.height <= b.top || b.top + b.height <= a.top;

/** Points of the line `placeHint` draws. */
const pointsOf = (line: string) => {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = (line.match(/-?[\d.]+/g) ?? []).map(Number);
  return Array.from({ length: 60 }, (_, i) => {
    const t = i / 59;
    const u = 1 - t;
    const mix = (a: number, b: number, c: number, d: number) => u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * d;
    return { x: mix(x0, x1, x2, x3), y: mix(y0, y1, y2, y3) };
  });
};

describe("placeHint", () => {
  it("stands on the side asked for when there is room, its line ending beside the target", () => {
    const placed = placeHint({ target, card, view, words: [], side: "right" });
    expect(placed?.card.left).toBeGreaterThan(target.left + target.width);
    const end = pointsOf(placed!.line).at(-1)!;
    expect(end.x).toBeGreaterThan(target.left + target.width);
    expect(end.x).toBeLessThan(target.left + target.width + 24);
    expect(end.y).toBeCloseTo(target.top + target.height / 2, 0);
  });

  it("takes another side when the card would leave the window", () => {
    const edge: Box = { left: 1240, top: 380, width: 30, height: 80 };
    const placed = placeHint({ target: edge, card, view, words: [], side: "right" });
    expect(placed!.card.left + card.width).toBeLessThan(edge.left);
  });

  it("never draws the line over a word", () => {
    const word: Box = { left: 175, top: 296, width: 60, height: 44 };
    const placed = placeHint({ target, card, view, words: [word], side: "right" });
    expect(placed).not.toBeNull();
    pointsOf(placed!.line).forEach(({ x, y }) => {
      const over = x > word.left && x < word.left + word.width && y > word.top && y < word.top + word.height;
      expect(over).toBe(false);
    });
  });

  it("keeps off the words it can keep off, and never covers what it points at", () => {
    const words: Box[] = [{ left: 230, top: 290, width: 400, height: 60 }];
    const placed = placeHint({ target, card, view, words, side: "right" })!;
    expect(apart({ ...placed.card, ...card }, words[0])).toBe(true);
    expect(apart({ ...placed.card, ...card }, target)).toBe(true);
  });

  it("bends round to the bottom when neighbours stand on both sides", () => {
    const tab: Box = { left: 500, top: 200, width: 110, height: 36 };
    const neighbours: Box[] = [
      { left: 390, top: 200, width: 100, height: 36 },
      { left: 620, top: 200, width: 100, height: 36 },
      { left: 440, top: 130, width: 240, height: 50 },
      { left: 300, top: 300, width: 520, height: 400 },
    ];
    const placed = placeHint({ target: tab, card, view, words: neighbours, side: "right" })!;
    expect(placed.card.left).toBeGreaterThan(neighbours[1].left);
    const end = pointsOf(placed.line).at(-1)!;
    expect(end.x).toBeCloseTo(tab.left + tab.width / 2, 0);
    expect(end.y).toBeGreaterThan(tab.top + tab.height);
  });

  it("gives up when nothing fits rather than cover the target", () => {
    expect(placeHint({ target, card, view: { width: 300, height: 200 }, words: [], side: "right" })).toBeNull();
  });
});
