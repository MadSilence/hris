import { windowOf, WINDOW_FROM } from "./useRowWindow";

describe("windowOf (HARDENING_PLAN 5.4)", () => {
  it("draws every row of a short list, or before a row has been measured", () => {
    expect(windowOf(WINDOW_FROM - 1, 5000, 800, 48, 40)).toEqual({ start: 0, end: WINDOW_FROM - 1, before: 0, after: 0 });
    expect(windowOf(1000, 5000, 800, 0, 40)).toEqual({ start: 0, end: 1000, before: 0, after: 0 });
  });

  it("at the top draws the first screen and the overscan, and stands in for the rest", () => {
    const w = windowOf(1000, 0, 480, 48, 40, 15);
    expect(w.start).toBe(0);
    expect(w.end).toBe(10 + 15);
    expect(w.before).toBe(0);
    expect(w.after).toBe((1000 - 25) * 48);
  });

  it("scrolled down, the rows under the viewport and the overscan either side; the heights add up", () => {
    const w = windowOf(1000, 40 + 500 * 48, 480, 48, 40, 15);
    expect(w.start).toBe(485);
    expect(w.end).toBe(525);
    expect(w.before + (w.end - w.start) * 48 + w.after).toBe(1000 * 48);
  });

  it("at the bottom stops at the last row", () => {
    const w = windowOf(1000, 40 + 1000 * 48, 480, 48, 40, 15);
    expect(w.end).toBe(1000);
    expect(w.after).toBe(0);
  });
});
