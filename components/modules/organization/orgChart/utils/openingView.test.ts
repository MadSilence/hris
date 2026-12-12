import { openingView } from "./openingView";

const opts = { top: 88 };

describe("the chart as it opens", () => {
  it("opens at 100 % with the top person centred", () => {
    const view = openingView({ x: 400, y: 0, w: 280, h: 120 }, { w: 1374, h: 917 }, opts);
    expect(view).toEqual({ x: 1374 / 2 - 540, y: 88, k: 1 });
  });

  it("stays at 100 % however wide the first level is", () => {
    expect(openingView({ x: 3000, y: 20, w: 280, h: 120 }, { w: 1374, h: 917 }, opts)?.k).toBe(1);
  });

  it("waits for the canvas's height", () => {
    expect(openingView({ x: 0, y: 0, w: 280, h: 120 }, { w: 1374, h: 0 }, opts)).toBeNull();
  });
});
