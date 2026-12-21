/**
 * Where every card of an org tree stands and how the lines run between them.
 *
 * Reports who manage somebody stand side by side under their manager; reports who manage nobody stand in one column
 * under them, hung off a spine. When a manager has both, the column closes the row. A line from a manager to their row
 * leaves the fold button in one soft sweep and turns down to its card with a rounded corner; a card right under its
 * manager gets a straight stem. No line has a sharp corner anywhere.
 */

export type Size = { w: number; h: number };

export type Box = { x: number; y: number; w: number; h: number };

export type LayoutTree = { id: string; children: LayoutTree[] };

/** The line into one card, drawn from its manager — so a picked person's path is the lines of their ancestors. */
export type Connector = { from: string; to: string; d: string };

export type Layout = {
  boxes: Map<string, Box>;
  connectors: Connector[];
  /** The dashed "No manager" group around its cards, when there is one. */
  group: (Box & { count: number }) | null;
  bounds: Box;
};

export const LEVEL_GAP = 64;
export const SIBLING_GAP = 24;
export const COLUMN_INDENT = 44;
export const SPINE_INDENT = 22;
export const COLUMN_GAP = 12;
export const CORNER = 16;
/** The radius of the sweep a line makes as it leaves the manager's card: the whole way down to the fork. */
export const SWEEP = LEVEL_GAP / 2;
export const GROUP_GAP = 60;
export const GROUP_PADDING = 12;
/** The group's label sits inside its top edge, above the cards. */
export const GROUP_TOP = 36;

type Placed = { id: string; x: number; y: number };

type Sub = {
  width: number;
  /** Left of the subtree's own card, from the subtree's left. */
  rootX: number;
  placed: Placed[];
  /** Points in the subtree's own frame. */
  lines: { from: string; to: string; points: [number, number][]; sweep?: boolean }[];
};

/** Drops repeated points and the middle of three in a line, so a turn is drawn only where the line turns. */
function turnsOf(points: [number, number][]): [number, number][] {
  const out: [number, number][] = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (last && last[0] === p[0] && last[1] === p[1]) continue;
    const before = out[out.length - 2];
    if (before && last && (before[0] - last[0]) * (last[1] - p[1]) === (before[1] - last[1]) * (last[0] - p[0])) {
      out[out.length - 1] = p;
      continue;
    }
    out.push(p);
  }
  return out;
}

/**
 * A polyline as a path whose every turn is a quarter curve of radius {@link CORNER} — the first `firstRadius` instead —
 * shrunk where a segment is too short to hold it.
 */
export function roundedPath(points: [number, number][], firstRadius: number = CORNER): string {
  const pts = turnsOf(points);
  if (pts.length === 0) return "";
  const parts = [`M${pts[0][0]} ${pts[0][1]}`];
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i];
    const next = pts[i + 1];
    if (!next) {
      parts.push(`L${x} ${y}`);
      break;
    }
    const [px, py] = pts[i - 1];
    const inLen = Math.hypot(x - px, y - py);
    const outLen = Math.hypot(next[0] - x, next[1] - y);
    // A segment between two turns lends each half of itself; an end segment lends all of itself.
    const inRoom = i === 1 ? inLen : inLen / 2;
    const outRoom = i + 2 === pts.length ? outLen : outLen / 2;
    const r = Math.min(i === 1 ? firstRadius : CORNER, inRoom, outRoom);
    const ax = x - ((x - px) / inLen) * r;
    const ay = y - ((y - py) / inLen) * r;
    const bx = x + ((next[0] - x) / outLen) * r;
    const by = y + ((next[1] - y) / outLen) * r;
    // No straight bit before a curve that starts where the line does.
    if (ax !== px || ay !== py) parts.push(`L${ax} ${ay}`);
    parts.push(`Q${x} ${y} ${bx} ${by}`);
  }
  return parts.join(" ");
}

function shift(sub: Sub, dx: number, dy: number): Sub {
  return {
    ...sub,
    placed: sub.placed.map((p) => ({ ...p, x: p.x + dx, y: p.y + dy })),
    lines: sub.lines.map((l) => ({ ...l, points: l.points.map(([x, y]) => [x + dx, y + dy] as [number, number]) })),
  };
}

/** A column of cards hung off a spine at `left + SPINE_INDENT`, the first one at `top`. */
function column(
  parentId: string,
  leaves: LayoutTree[],
  size: (id: string) => Size,
  left: number,
  top: number,
  start: [number, number][],
): { placed: Placed[]; lines: Sub["lines"]; width: number } {
  const spine = left + SPINE_INDENT;
  const placed: Placed[] = [];
  const lines: Sub["lines"] = [];
  let y = top;
  let width = 0;
  for (const leaf of leaves) {
    const s = size(leaf.id);
    placed.push({ id: leaf.id, x: left + COLUMN_INDENT, y });
    const mid = y + s.h / 2;
    lines.push({ from: parentId, to: leaf.id, points: [...start, [spine, mid], [left + COLUMN_INDENT, mid]] });
    width = Math.max(width, COLUMN_INDENT + s.w);
    y += s.h + COLUMN_GAP;
  }
  return { placed, lines, width };
}

function layoutSubtree(node: LayoutTree, size: (id: string) => Size, collapsed: ReadonlySet<string>): Sub {
  const own = size(node.id);
  const kids = collapsed.has(node.id) ? [] : node.children;
  if (kids.length === 0) {
    return { width: own.w, rootX: 0, placed: [{ id: node.id, x: 0, y: 0 }], lines: [] };
  }

  const managers = kids.filter((k) => k.children.length > 0);
  const leaves = kids.filter((k) => k.children.length === 0);

  if (managers.length === 0) {
    const col = column(node.id, leaves, size, 0, own.h + CORNER * 2, [[SPINE_INDENT, own.h]]);
    return {
      width: Math.max(own.w, col.width),
      rootX: 0,
      placed: [{ id: node.id, x: 0, y: 0 }, ...col.placed],
      lines: col.lines,
    };
  }

  const rowTop = own.h + LEVEL_GAP;
  const fork = own.h + LEVEL_GAP / 2;
  let cursor = 0;
  const subs: { sub: Sub; left: number }[] = [];
  for (const m of managers) {
    const sub = layoutSubtree(m, size, collapsed);
    subs.push({ sub, left: cursor });
    cursor += sub.width + SIBLING_GAP;
  }
  const columnLeft = cursor;
  let rowWidth = cursor - SIBLING_GAP;
  let columnWidth = 0;
  if (leaves.length > 0) {
    columnWidth = Math.max(...leaves.map((l) => COLUMN_INDENT + size(l.id).w));
    rowWidth = columnLeft + columnWidth;
  }

  // The manager stands over the middle of their row; a card wider than its row pushes the row instead.
  const rowShift = Math.max(0, (own.w - rowWidth) / 2);
  const rootX = rowShift + rowWidth / 2 - own.w / 2;
  const cx = rootX + own.w / 2;

  const placed: Placed[] = [{ id: node.id, x: rootX, y: 0 }];
  const lines: Sub["lines"] = [];
  for (const { sub, left } of subs) {
    const moved = shift(sub, left + rowShift, rowTop);
    placed.push(...moved.placed);
    lines.push(...moved.lines);
    const child = moved.placed[0];
    const ccx = child.x + size(child.id).w / 2;
    lines.push({ from: node.id, to: child.id, points: [[cx, own.h], [cx, fork], [ccx, fork], [ccx, rowTop]], sweep: true });
  }
  if (leaves.length > 0) {
    const left = columnLeft + rowShift;
    const col = column(node.id, leaves, size, left, rowTop, [[cx, own.h], [cx, fork], [left + SPINE_INDENT, fork]]);
    placed.push(...col.placed);
    lines.push(...col.lines.map((line) => ({ ...line, sweep: true })));
  }

  return { width: Math.max(own.w, rowWidth + rowShift * 2), rootX, placed, lines };
}

/**
 * Lays out the trees side by side, the first (the top person's) leftmost; then the people with no manager, in their
 * dashed group to the right of everything.
 */
export function layoutForest({
  trees,
  group,
  size,
  collapsed,
}: {
  trees: LayoutTree[];
  group: string[];
  size: (id: string) => Size;
  collapsed: ReadonlySet<string>;
}): Layout {
  const boxes = new Map<string, Box>();
  const connectors: Connector[] = [];
  let cursor = 0;

  for (const tree of trees) {
    const sub = shift(layoutSubtree(tree, size, collapsed), cursor, 0);
    for (const p of sub.placed) boxes.set(p.id, { x: p.x, y: p.y, ...size(p.id) });
    for (const l of sub.lines) connectors.push({ from: l.from, to: l.to, d: roundedPath(l.points, l.sweep ? SWEEP : CORNER) });
    cursor += sub.width + SIBLING_GAP;
  }

  let groupBox: Layout["group"] = null;
  if (group.length > 0) {
    const left = trees.length > 0 ? cursor - SIBLING_GAP + GROUP_GAP : 0;
    let x = left + GROUP_PADDING;
    let tallest = 0;
    for (const id of group) {
      const s = size(id);
      boxes.set(id, { x, y: 0, ...s });
      x += s.w + SIBLING_GAP;
      tallest = Math.max(tallest, s.h);
    }
    groupBox = {
      x: left,
      y: -GROUP_TOP,
      w: x - SIBLING_GAP + GROUP_PADDING - left,
      h: GROUP_TOP + tallest + GROUP_PADDING,
      count: group.length,
    };
  }

  return { boxes, connectors, group: groupBox, bounds: boundsOf([...boxes.values(), ...(groupBox ? [groupBox] : [])]) };
}

export function boundsOf(boxes: Box[]): Box {
  if (boxes.length === 0) return { x: 0, y: 0, w: 0, h: 0 };
  const x = Math.min(...boxes.map((b) => b.x));
  const y = Math.min(...boxes.map((b) => b.y));
  const right = Math.max(...boxes.map((b) => b.x + b.w));
  const bottom = Math.max(...boxes.map((b) => b.y + b.h));
  return { x, y, w: right - x, h: bottom - y };
}

/** The ids from a tree's top down to `id`, both ends included; empty when it is not in the tree. */
export function pathTo(trees: LayoutTree[], id: string): string[] {
  const walk = (node: LayoutTree, trail: string[]): string[] | null => {
    const here = [...trail, node.id];
    if (node.id === id) return here;
    for (const c of node.children) {
      const found = walk(c, here);
      if (found) return found;
    }
    return null;
  };
  for (const t of trees) {
    const found = walk(t, []);
    if (found) return found;
  }
  return [];
}

/** Every id at or under `id` in the trees. */
export function branchOf(trees: LayoutTree[], id: string): string[] {
  const find = (node: LayoutTree): LayoutTree | null => {
    if (node.id === id) return node;
    for (const c of node.children) {
      const f = find(c);
      if (f) return f;
    }
    return null;
  };
  for (const t of trees) {
    const node = find(t);
    if (node) {
      const out: string[] = [];
      const collect = (n: LayoutTree) => {
        out.push(n.id);
        n.children.forEach(collect);
      };
      collect(node);
      return out;
    }
  }
  return [];
}
