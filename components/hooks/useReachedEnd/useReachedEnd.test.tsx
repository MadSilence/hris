import { act, render } from "@testing-library/react";
import { useReachedEnd } from "./useReachedEnd";

const watching = new Set<FakeObserver>();
class FakeObserver {
  constructor(private readonly told: (entries: { isIntersecting: boolean }[]) => void, readonly options?: IntersectionObserverInit) {}
  observe() { watching.add(this); }
  disconnect() { watching.delete(this); }
  see(isIntersecting = true) { act(() => this.told([{ isIntersecting }])); }
}
const real = window.IntersectionObserver;
beforeEach(() => { window.IntersectionObserver = FakeObserver as unknown as typeof IntersectionObserver; });
afterEach(() => { window.IntersectionObserver = real; });

const List = ({ shown = true, ...ask }: { shown?: boolean; hasMore: boolean; busy: boolean; onReach: () => void; margin?: string; root?: string }) => {
  const end = useReachedEnd(ask);
  return shown ? <div data-box=""><div ref={end} /></div> : null;
};
const only = () => { expect(watching.size).toBe(1); return [...watching][0]; };

it("asks for more when the end comes into view, by the newest callback, without watching afresh on every render", () => {
  const [old, latest] = [jest.fn(), jest.fn()];
  const { rerender, unmount } = render(<List hasMore busy={false} onReach={old} margin="400px 0px" />);
  const first = only();
  expect(first.options).toEqual({ rootMargin: "400px 0px" });
  rerender(<List hasMore busy={false} onReach={latest} margin="400px 0px" />);
  expect(only()).toBe(first);
  first.see(false);
  expect(latest).not.toHaveBeenCalled();
  first.see();
  expect(latest).toHaveBeenCalledTimes(1);
  expect(old).not.toHaveBeenCalled();
  unmount();
  expect(watching.size).toBe(0);
});

it("stops while a page is on its way and watches afresh after it, so an end still in view asks again", () => {
  const onReach = jest.fn();
  const { rerender } = render(<List hasMore busy={false} onReach={onReach} />);
  const first = only();
  rerender(<List hasMore busy onReach={onReach} />);
  expect(watching.size).toBe(0);
  rerender(<List hasMore busy={false} onReach={onReach} />);
  expect(only()).not.toBe(first);
  rerender(<List hasMore={false} busy={false} onReach={onReach} />);
  expect(watching.size).toBe(0);
});

it("measures from the box the list scrolls in", () => {
  const { container } = render(<List hasMore busy={false} onReach={jest.fn()} margin="200px" root="[data-box]" />);
  expect(only().options).toEqual({ rootMargin: "200px", root: container.querySelector("[data-box]") });
});

it("starts once the end is drawn, and does without an observer where the browser has none", () => {
  const { rerender } = render(<List shown={false} hasMore busy={false} onReach={jest.fn()} />);
  expect(watching.size).toBe(0);
  rerender(<List hasMore busy={false} onReach={jest.fn()} />);
  only();
  Reflect.deleteProperty(window, "IntersectionObserver");
  expect(() => rerender(<List hasMore busy={false} onReach={jest.fn()} margin="1px" />)).not.toThrow();
});
