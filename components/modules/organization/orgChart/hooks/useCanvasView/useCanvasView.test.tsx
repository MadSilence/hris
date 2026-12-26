import { act, render } from "@testing-library/react";
import { StrictMode } from "react";

import { useCanvasView } from "./useCanvasView";

type Live = { callback: () => void; disconnected: boolean };
const observers: Live[] = [];

beforeAll(() => {
  Object.defineProperty(global, "ResizeObserver", {
    configurable: true,
    writable: true,
    value: class {
      live: Live;
      constructor(callback: () => void) {
        this.live = { callback, disconnected: false };
        observers.push(this.live);
      }
      observe() {}
      disconnect() {
        this.live.disconnected = true;
      }
    },
  });
});

let seen = { w: 0, h: 0 };
const record = (size: { w: number; h: number }) => {
  seen = size;
};
function Probe({ onSize = record }: { onSize?: (size: { w: number; h: number }) => void }) {
  const view = useCanvasView();
  onSize(view.size);
  return <div ref={view.ref} />;
}

describe("the canvas's size", () => {
  it("follows the canvas after it is first measured at a height of 0, in strict mode too", () => {
    let height = 0;
    jest.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1374);
    jest.spyOn(HTMLElement.prototype, "clientHeight", "get").mockImplementation(() => height);
    render(
      <StrictMode>
        <Probe />
      </StrictMode>,
    );
    expect(seen).toEqual({ w: 1374, h: 0 });

    height = 917;
    act(() => observers.filter((o) => !o.disconnected).forEach((o) => o.callback()));
    expect(seen).toEqual({ w: 1374, h: 917 });
  });
});

describe("fitting", () => {
  it("leaves the tools above the canvas clear", () => {
    jest.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1000);
    jest.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(600);
    let canvas!: ReturnType<typeof useCanvasView>;
    const keep = (view: typeof canvas) => {
      canvas = view;
    };
    function Canvas({ onView }: { onView: typeof keep }) {
      const view = useCanvasView();
      onView(view);
      return <div ref={view.ref} />;
    }
    render(<Canvas onView={keep} />);
    const box = { x: 0, y: 0, w: 400, h: 2000 };
    act(() => canvas.fit(box, { padding: 40, top: 88 }));
    const { y, k } = canvas.view;
    expect(y).toBeCloseTo(88);
    expect(y + box.h * k).toBeCloseTo(560);
  });
});
