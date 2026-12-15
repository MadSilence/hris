import type { Box, LayoutTree } from "@/components/modules/organization/orgChart/layout/orgLayout";

import { branchSizes, fitArea, minimapMark, nearestCard } from "./chartFit";

const tree: LayoutTree = {
  id: "ceo",
  children: [
    { id: "eng", children: [{ id: "dev", children: [{ id: "intern", children: [] }] }, { id: "qa", children: [] }] },
    { id: "hr", children: [] },
  ],
};

const box = (x: number, y: number): Box => ({ x, y, w: 10, h: 10 });

describe("Fit to screen", () => {
  it("counts everyone under a card, at any depth, for its branch pill", () => {
    const sizes = branchSizes([tree]);
    expect(sizes.get("ceo")).toBe(5);
    expect(sizes.get("eng")).toBe(3);
    expect(sizes.get("dev")).toBe(1);
    expect(sizes.get("hr")).toBe(0);
  });

  it("frames the top card and the level under it, not the cards further down", () => {
    const boxes = new Map([
      ["ceo", box(50, 0)],
      ["eng", box(0, 100)],
      ["hr", box(100, 100)],
      ["dev", box(0, 900)],
    ]);
    expect(fitArea(tree, boxes)).toEqual({ x: 0, y: 0, w: 110, h: 110 });
    expect(fitArea(undefined, boxes)).toBeNull();
  });
});

describe("the minimap", () => {
  it("marks where the cards on screen stand in the whole company", () => {
    const drawn = new Map([
      ["ceo", box(0, 0)],
      ["eng", box(0, 100)],
      ["hr", box(500, 100)],
    ]);
    const whole = new Map([
      ["ceo", box(300, 0)],
      ["eng", box(100, 100)],
      ["hr", box(700, 100)],
      ["dev", box(100, 200)],
    ]);
    expect(minimapMark(drawn, whole, { x: -5, y: -5, w: 30, h: 130 })).toEqual({ x: 100, y: 0, w: 210, h: 110 });
    expect(minimapMark(drawn, whole, { x: 2000, y: 2000, w: 10, h: 10 })).toBeNull();
  });

  it("goes to the card nearest the press", () => {
    const whole = new Map([
      ["ceo", box(300, 0)],
      ["dev", box(100, 200)],
    ]);
    expect(nearestCard(whole, 110, 190)).toBe("dev");
    expect(nearestCard(new Map(), 0, 0)).toBeNull();
  });
});
