import { wheelZoomFactor } from "./wheelZoom";

const wheel = (over: Partial<WheelEvent>) => ({ ctrlKey: false, metaKey: false, deltaY: 0, deltaMode: 0, ...over });

describe("wheelZoomFactor", () => {
  it("takes one pinch from the whole chart to about full size", () => {
    let zoom = 0.4;
    for (let i = 0; i < 30; i++) zoom *= wheelZoomFactor(wheel({ ctrlKey: true, deltaY: -3 }), false)!;
    expect(zoom).toBeGreaterThan(0.95);
    expect(zoom).toBeLessThan(1.05);
  });

  it("comes back to where it was when the fingers do", () => {
    const out = wheelZoomFactor(wheel({ ctrlKey: true, deltaY: 7 }), false)!;
    const back = wheelZoomFactor(wheel({ ctrlKey: true, deltaY: -7 }), false)!;
    expect(out * back).toBeCloseTo(1);
  });

  it("keeps the small step for a mouse wheel with Ctrl or ⌘ held", () => {
    const step = Math.exp(0.25);
    expect(wheelZoomFactor(wheel({ ctrlKey: true, deltaY: -100 }), true)).toBeCloseTo(step);
    expect(wheelZoomFactor(wheel({ metaKey: true, deltaY: -100 }), false)).toBeCloseTo(step);
    // Ctrl pressed before the page had the keyboard: a notch is still a notch.
    expect(wheelZoomFactor(wheel({ ctrlKey: true, deltaY: -100 }), false)).toBeCloseTo(step);
  });

  it("leaves a plain scroll to pan", () => {
    expect(wheelZoomFactor(wheel({ deltaY: -40 }), false)).toBeNull();
  });
});
