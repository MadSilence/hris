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
