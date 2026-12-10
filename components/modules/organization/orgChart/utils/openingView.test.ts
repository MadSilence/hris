import { openingView } from "./openingView";

const opts = { top: 88, padding: 40 };

describe("the chart as it opens", () => {
  it("opens at 100 % when the first level fits", () => {
    const view = openingView({ x: 0, y: 0, w: 1124, h: 600 }, 0, { w: 1374, h: 917 }, opts);
    expect(view).toEqual({ x: 1374 / 2 - 562, y: 88, k: 1 });
  });

  it("waits for the canvas's height instead of zooming to the floor", () => {
    expect(openingView({ x: 0, y: 0, w: 1124, h: 986 }, 0, { w: 1374, h: 0 }, opts)).toBeNull();
  });

  it("zooms out only as far as the first level needs", () => {
    const view = openingView({ x: 0, y: 0, w: 1124, h: 986 }, 0, { w: 1374, h: 917 }, opts);
    expect(view?.k).toBeCloseTo((917 - 88 - 40) / 986);
  });
});
