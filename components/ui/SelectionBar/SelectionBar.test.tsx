import { render, screen } from "@testing-library/react";
import { StarIcon } from "@hugeicons/core-free-icons";
import { SelectionBar } from "./SelectionBar";

describe("SelectionBar", () => {
  // A zero-height marker beside the bar was a second flex item and added a gap, so the rows moved under the pointer at
  // the first tick and the next click missed its checkbox.
  it("adds exactly one element to its parent, so a flex gap does not grow when it appears", () => {
    const { container } = render(
      <SelectionBar count={1} onClear={() => undefined} actions={[{ key: "star", label: "Star", icon: StarIcon, onClick: () => undefined }]} />,
    );
    expect(container.childElementCount).toBe(1);
    expect(container.firstElementChild).toBe(screen.getByRole("region"));
  });
});

describe("SelectionBar — People's bar", () => {
  it("offers Ask noddo first, and × last as the only way to clear", () => {
    const onClear = jest.fn();
    render(
      <SelectionBar
        clearLast
        count={3}
        onClear={onClear}
        onAskNoddo={() => undefined}
        extra={<button type="button">Select all 245</button>}
        actions={[{ key: "star", label: "Star", icon: StarIcon, onClick: () => undefined }]}
      />,
    );
    expect(screen.getByText("3 selected")).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).toBeNull();
    const buttons = screen.getAllByRole("button");
    expect(buttons.map((one) => one.getAttribute("aria-label") ?? one.textContent)).toEqual(["Select all 245", "Ask noddo", "Star", "Clear selection"]);
    buttons[3].click();
    expect(onClear).toHaveBeenCalledTimes(1);
  });
});
