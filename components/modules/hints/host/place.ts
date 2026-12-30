import type { HintSide } from "../catalogue";

export type Box = { left: number; top: number; width: number; height: number };
export type Placed = { card: { left: number; top: number }; line: string; head: string };

type Point = { x: number; y: number };

const RING_GAP = 14;
const EDGE = 12;
const DISTANCES = [88, 60, 120, 170, 240, 320, 400];
const SHIFTS = [0, -28, 28, -64, 64, -110, 110, -170, 170, -250, 250, -340, 340];
const SIDES: readonly HintSide[] = ["right", "left", "below", "above"];
const STEPS = 24;
/** What a covered pixel of the page costs against a pixel of distance: the card moves off before it covers a title. */
const COVERED = 4;
/** A line that bends round to another side of what it points at is second best. */
const BENT = 900;
const BENDS = [18, 34, 56];

const right = (b: Box) => b.left + b.width;
const bottom = (b: Box) => b.top + b.height;
const overlap = (a: Box, b: Box): number =>
  Math.max(0, Math.min(right(a), right(b)) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(bottom(a), bottom(b)) - Math.max(a.top, b.top));
const inside = (p: Point, b: Box, by: number): boolean =>
  p.x > b.left - by && p.x < right(b) + by && p.y > b.top - by && p.y < bottom(b) + by;
const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high);

type Curve = { from: Point; c1: Point; c2: Point; to: Point };

const at = ({ from, c1, c2, to }: Curve, t: number): Point => {
  const u = 1 - t;
  const mix = (a: number, b: number, c: number, d: number) => u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
  return { x: mix(from.x, c1.x, c2.x, to.x), y: mix(from.y, c1.y, c2.y, to.y) };
};

const curveFor = (side: HintSide, target: Box, card: Box): Curve => {
  const centre = { x: target.left + target.width / 2, y: target.top + target.height / 2 };
  if (side === "right" || side === "left") {
    const from = { x: side === "right" ? card.left : right(card), y: card.top + card.height / 2 };
    const to = { x: side === "right" ? right(target) + RING_GAP : target.left - RING_GAP, y: centre.y };
    const half = (from.x + to.x) / 2;
    return { from, c1: { x: half, y: from.y }, c2: { x: half, y: to.y }, to };
  }
  const from = { x: clamp(centre.x, card.left + 28, right(card) - 28), y: side === "below" ? card.top : bottom(card) };
  const to = { x: centre.x, y: side === "below" ? bottom(target) + RING_GAP : target.top - RING_GAP };
  const half = (from.y + to.y) / 2;
  return { from, c1: { x: from.x, y: half }, c2: { x: to.x, y: half }, to };
};

/** From a card beside the target, round to its top or bottom, where a neighbour stands between the two. */
const bentCurve = (side: "right" | "left", arrives: "below" | "above", target: Box, card: Box, bend: number): Curve => {
  const down = arrives === "below" ? 1 : -1;
  const from = { x: side === "right" ? card.left : right(card), y: card.top + card.height / 2 };
  const to = { x: target.left + target.width / 2, y: arrives === "below" ? bottom(target) + RING_GAP : target.top - RING_GAP };
  return { from, c1: { x: (from.x + to.x) / 2, y: to.y + down * bend }, c2: { x: to.x, y: to.y + down * bend }, to };
};

type Way = { curve: Curve; arrives: HintSide; cost: number };

const waysTo = (side: HintSide, target: Box, card: Box): Way[] => {
  const ways: Way[] = [{ curve: curveFor(side, target, card), arrives: side, cost: 0 }];
  if (side !== "right" && side !== "left") return ways;
  for (const arrives of ["below", "above"] as const) {
    for (const bend of BENDS) ways.push({ curve: bentCurve(side, arrives, target, card, bend), arrives, cost: BENT + bend });
  }
  return ways;
};

const cardFor = (side: HintSide, target: Box, size: { width: number; height: number }, distance: number, shift: number): Box => {
  const middle = { x: target.left + target.width / 2 - size.width / 2, y: target.top + target.height / 2 - size.height / 2 };
  switch (side) {
    case "right": return { ...size, left: right(target) + distance, top: middle.y + shift };
    case "left": return { ...size, left: target.left - distance - size.width, top: middle.y + shift };
    case "below": return { ...size, left: middle.x + shift, top: bottom(target) + distance };
    case "above": return { ...size, left: middle.x + shift, top: target.top - distance - size.height };
  }
};

const crosses = (curve: Curve, card: Box, words: readonly Box[], view: { width: number; height: number }): boolean => {
  const way = Array.from({ length: STEPS + 1 }, (_, i) => at(curve, i / STEPS)).filter((point) => !inside(point, card, 0));
  return way.some((point) => point.x < 0 || point.y < 0 || point.x > view.width || point.y > view.height)
    || words.some((word) => way.some((point) => inside(point, word, 3)));
};

const n = (value: number) => Math.round(value * 10) / 10;

/** An open arrow head at the end of the line, along the way it arrives. */
const headOf = (side: HintSide, to: Point): string => {
  const [dx, dy] = side === "right" ? [1, 0] : side === "left" ? [-1, 0] : side === "below" ? [0, 1] : [0, -1];
  const wing = (across: number) => `${n(to.x + dx * 10 + dy * across)} ${n(to.y + dy * 10 + dx * across)}`;
  return `M ${wing(6)} L ${n(to.x)} ${n(to.y)} L ${wing(-6)}`;
};

/**
 * Where a hint's card stands and how its line runs. The line keeps to empty space and never crosses a word; the card
 * covers as few words as it can and stays near. Null when no place on the screen allows that.
 */
export const placeHint = ({ target, card, view, words, side }: {
  /** What it points at, its ring included. */
  target: Box;
  card: { width: number; height: number };
  view: { width: number; height: number };
  /** What stands on the page and may be read. */
  words: readonly Box[];
  side: HintSide;
}): Placed | null => {
  let best: { score: number; box: Box; way: Way } | null = null;
  const keepOff = { left: target.left - EDGE, top: target.top - EDGE, width: target.width + 2 * EDGE, height: target.height + 2 * EDGE };
  [side, ...SIDES.filter((one) => one !== side)].forEach((where, order) => {
    for (const distance of DISTANCES) {
      for (const shift of SHIFTS) {
        const box = cardFor(where, target, card, distance, shift);
        if (box.left < EDGE || box.top < EDGE || right(box) > view.width - EDGE || bottom(box) > view.height - EDGE) continue;
        if (overlap(box, keepOff) > 0) continue;
        const near = order * 5000 + distance * 8 + Math.abs(shift) * 6;
        if (best && near >= best.score) continue;
        const covered = near + words.reduce((sum, word) => sum + overlap(box, word), 0) * COVERED;
        if (best && covered >= best.score) continue;
        const way = waysTo(where, target, box).find(({ curve }) => !crosses(curve, box, words, view));
        if (!way) continue;
        const score = covered + way.cost;
        if (!best || score < best.score) best = { score, box, way };
      }
    }
  });
  const found = best as { box: Box; way: Way } | null;
  if (!found) return null;
  const { from, c1, c2, to } = found.way.curve;
  return {
    card: { left: n(found.box.left), top: n(found.box.top) },
    line: `M ${n(from.x)} ${n(from.y)} C ${n(c1.x)} ${n(c1.y)} ${n(c2.x)} ${n(c2.y)} ${n(to.x)} ${n(to.y)}`,
    head: headOf(found.way.arrives, to),
  };
};
