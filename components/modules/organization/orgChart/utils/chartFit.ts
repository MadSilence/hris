import {
  boundsOf,
  type Box,
  type LayoutTree,
} from "@/components/modules/organization/orgChart/layout/orgLayout";

/** How many cards stand under each card, at any depth: the count its branch pill shows. */
export function branchSizes(trees: LayoutTree[]): Map<string, number> {
  const out = new Map<string, number>();
  const walk = (n: LayoutTree): number => {
    const below = n.children.reduce((sum, c) => sum + 1 + walk(c), 0);
    out.set(n.id, below);
    return below;
  };
  trees.forEach(walk);
  return out;
}

/** What Fit to screen frames: the top card and the level under it — a chart a person can read. */
export function fitArea(top: LayoutTree | undefined, boxes: Map<string, Box>): Box | null {
  if (!top) return null;
  const shown = [top.id, ...top.children.map((c) => c.id)]
    .map((id) => boxes.get(id))
    .filter((b): b is Box => Boolean(b));
  return shown.length ? boundsOf(shown) : null;
}

/**
 * Where the screen is on the whole company. The chart on screen has folded branches and the minimap draws every
 * branch open, so the two places differ: the mark is the cards on screen, found again in the open layout.
 */
export function minimapMark(
  drawn: Map<string, Box>,
  whole: Map<string, Box>,
  visible: Box,
): Box | null {
  const seen: Box[] = [];
  for (const [id, box] of drawn) {
    if (!overlaps(box, visible)) continue;
    const there = whole.get(id);
    if (there) seen.push(there);
  }
  return seen.length ? boundsOf(seen) : null;
}

/** The card nearest a point of the open layout: where a press on the minimap goes. */
export function nearestCard(boxes: Map<string, Box>, x: number, y: number): string | null {
  let best: string | null = null;
  let bestDistance = Infinity;
  for (const [id, b] of boxes) {
    const d = Math.hypot(b.x + b.w / 2 - x, b.y + b.h / 2 - y);
    if (d < bestDistance) {
      bestDistance = d;
      best = id;
    }
  }
  return best;
}

export const contains = (b: Box, x: number, y: number) =>
  x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;

export const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
