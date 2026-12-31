import * as React from "react";
import { fireEvent, render } from "@testing-library/react";
import { changeBetween, ListMotion } from "./ListMotion";

describe("what came and what went", () => {
  it("tells a row that left from a list read anew", () => {
    expect(changeBetween(["a", "b", "c"], ["a", "c"])).toEqual({ came: [], went: ["b"] });
    expect(changeBetween(["a", "c"], ["a", "b", "c"])).toEqual({ came: ["b"], went: [] });
    expect(changeBetween([], ["a"])).toBeNull();
    expect(changeBetween(["a", "b"], ["b", "a"])).toBeNull();
    expect(changeBetween(["a", "b", "c"], ["x", "c"])).toBeNull();
    expect(changeBetween(["a", "b"], ["x"])).toBeNull();
  });

  it("leaves alone a row the next page lent", () => {
    expect(changeBetween(["a", "b", "c"], ["a", "c", "d"])).toEqual({ came: [], went: ["b"] });
  });
});

describe("ListMotion", () => {
  const animate = jest.fn();
  const List = ({ ids, view }: { ids: string[]; view?: string }) => {
    const list = React.useRef<HTMLUListElement>(null);
    return (
      <ul ref={list}>
        <ListMotion list={list} view={view} />
        {ids.map((id) => <li key={id} data-row={id}>{id}</li>)}
      </ul>
    );
  };
  let still = false;

  beforeEach(() => {
    still = false;
    jest.useFakeTimers();
    fireEvent.pointerDown(document.body);
    animate.mockReset().mockImplementation(() => ({}));
    Element.prototype.animate = animate as unknown as Element["animate"];
    window.matchMedia = ((query: string) => ({ matches: still, media: query })) as unknown as typeof window.matchMedia;
  });
  afterEach(() => {
    jest.useRealTimers();
    delete (Element.prototype as { animate?: unknown }).animate;
  });

  it("fades the row that left, takes its copy away and says nothing of it", () => {
    const { container, rerender } = render(<List ids={["a", "b", "c"]} />);
    rerender(<List ids={["a", "c"]} />);
    const copy = container.querySelector("[aria-hidden]");
    expect(copy).toHaveTextContent("b");
    expect(copy).not.toHaveAttribute("data-row");
    jest.runAllTimers();
    expect(container.querySelector("ul")).toHaveTextContent(/^ac$/);
  });

  it("tints a row that came", () => {
    const { rerender } = render(<List ids={["a"]} />);
    rerender(<List ids={["a", "b"]} />);
    expect(JSON.stringify(animate.mock.calls)).toContain("--accent-subtle");
  });

  it("stands still when the view changed, now or while its rows were on their way", () => {
    const { rerender } = render(<List ids={["a", "b"]} view="" />);
    rerender(<List ids={["a", "b"]} view="open" />);
    rerender(<List ids={["a"]} view="open" />);
    expect(animate).not.toHaveBeenCalled();
  });

  it("stands still when nobody did anything", () => {
    jest.advanceTimersByTime(60_000);
    const { rerender } = render(<List ids={["a", "b"]} />);
    rerender(<List ids={["a"]} />);
    expect(animate).not.toHaveBeenCalled();
  });

  it("stands still for a reader who asked for less motion", () => {
    still = true;
    const { container, rerender } = render(<List ids={["a", "b"]} />);
    rerender(<List ids={["a"]} />);
    expect(animate).not.toHaveBeenCalled();
    expect(container.querySelectorAll("li")).toHaveLength(1);
  });
});
