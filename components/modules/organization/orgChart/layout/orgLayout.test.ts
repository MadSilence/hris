import { branchOf, layoutForest, pathTo, roundedPath, type LayoutTree } from "./orgLayout";

const card = () => ({ w: 240, h: 120 });
const leaf = (id: string): LayoutTree => ({ id, children: [] });
const node = (id: string, ...children: LayoutTree[]): LayoutTree => ({ id, children });

describe("layoutForest", () => {
  it("hangs people who manage nobody in a column under their manager", () => {
    const { boxes, connectors } = layoutForest({
      trees: [node("alice", leaf("a1"), leaf("a2"), leaf("a3"))],
      group: [],
      size: card,
      collapsed: new Set(),
    });

    expect(boxes.get("alice")).toEqual({ x: 0, y: 0, w: 240, h: 120 });
    expect(boxes.get("a1")).toMatchObject({ x: 44, y: 184 });
    expect(boxes.get("a2")).toMatchObject({ x: 44, y: 316 });
    expect(boxes.get("a3")).toMatchObject({ x: 44, y: 448 });
    // Out of the fold button in the same sweep as a row of managers, then down the spine and into the card's left middle.
    expect(connectors.find((c) => c.to === "a1")?.d).toBe(
      "M120 120 Q120 152 88 152 L38 152 Q22 152 22 168 L22 228 Q22 244 38 244 L44 244",
    );
  });

  it("stands managers side by side and closes the row with a column of the rest", () => {
    const { boxes } = layoutForest({
      trees: [node("priya", node("leo", leaf("l1")), leaf("adam"), leaf("noah"))],
      group: [],
      size: card,
      collapsed: new Set(),
    });

    // Leo's subtree is 284 wide (his column); the closing column starts 24 later, its cards 44 in.
    expect(boxes.get("leo")).toMatchObject({ x: 0, y: 184 });
    expect(boxes.get("adam")).toMatchObject({ x: 352, y: 184 });
    expect(boxes.get("noah")).toMatchObject({ x: 352, y: 316 });
    // The manager stands over the middle of the row: (0 + 592) / 2 − 120.
    expect(boxes.get("priya")).toMatchObject({ x: 176, y: 0 });
  });

  it("sweeps the lines into a row of managers and keeps a lone report under its manager straight", () => {
    const { connectors } = layoutForest({
      trees: [node("ceo", node("john", leaf("j1")), node("mary", leaf("m1"))), node("solo", node("only", leaf("o1")))],
      group: [],
      size: card,
      collapsed: new Set(["john", "mary", "only"]),
    });
    // ceo stands over a 504-wide row: centre 252; john's centre 120.
    expect(connectors.find((c) => c.to === "john")?.d).toBe("M252 120 Q252 152 220 152 L136 152 Q120 152 120 168 L120 184");
    expect(connectors.find((c) => c.to === "only")?.d).toMatch(/^M\S+ 120 L\S+ 184$/);
  });

  it("puts a folded branch's people nowhere", () => {
    const { boxes } = layoutForest({
      trees: [node("ceo", node("john", leaf("j1")), node("mary", leaf("m1")))],
      group: [],
      size: card,
      collapsed: new Set(["john", "mary"]),
    });

    expect([...boxes.keys()].sort()).toEqual(["ceo", "john", "mary"]);
    expect(boxes.get("john")).toMatchObject({ x: 0, y: 184 });
    expect(boxes.get("mary")).toMatchObject({ x: 264, y: 184 });
  });

  it("moves the cards to the right by 120 when one opens to 360", () => {
    const tree = node("ceo", node("john", leaf("j1")), node("mary", leaf("m1")));
    const collapsed = new Set(["john", "mary"]);
    const closed = layoutForest({ trees: [tree], group: [], size: card, collapsed });
    const opened = layoutForest({
      trees: [tree],
      group: [],
      size: (id) => (id === "john" ? { w: 360, h: 400 } : card()),
      collapsed,
    });

    expect(opened.boxes.get("mary")!.x - closed.boxes.get("mary")!.x).toBe(120);
  });

  it("draws the No manager group to the right of everything", () => {
    const { boxes, group } = layoutForest({
      trees: [node("ceo", leaf("a"))],
      group: ["ulia", "petr"],
      size: card,
      collapsed: new Set(),
    });

    expect(group).toEqual({ x: 344, y: -36, w: 528, h: 168, count: 2 });
    expect(boxes.get("ulia")).toMatchObject({ x: 356, y: 0 });
    expect(boxes.get("petr")).toMatchObject({ x: 620, y: 0 });
  });
});

describe("roundedPath", () => {
  it("rounds every turn and leaves a straight line straight", () => {
    expect(roundedPath([[0, 0], [0, 100]])).toBe("M0 0 L0 100");
    expect(roundedPath([[0, 0], [0, 32], [100, 32], [100, 64]])).toBe(
      "M0 0 L0 16 Q0 32 16 32 L84 32 Q100 32 100 48 L100 64",
    );
  });

  it("leaves the manager in one sweep, with no straight bit first, when the first turn takes the whole stem", () => {
    expect(roundedPath([[648, 120], [648, 152], [120, 152], [120, 184]], 32)).toBe(
      "M648 120 Q648 152 616 152 L136 152 Q120 152 120 168 L120 184",
    );
  });

  it("draws a card right under its manager as a straight stem", () => {
    expect(roundedPath([[120, 120], [120, 152], [120, 152], [120, 184]], 32)).toBe("M120 120 L120 184");
  });
});

describe("tree helpers", () => {
  const trees = [node("ceo", node("john", leaf("j1")), leaf("mary"))];

  it("finds the path from the top to a person", () => {
    expect(pathTo(trees, "j1")).toEqual(["ceo", "john", "j1"]);
    expect(pathTo(trees, "nobody")).toEqual([]);
  });

  it("collects a branch", () => {
    expect(branchOf(trees, "john")).toEqual(["john", "j1"]);
  });
});
