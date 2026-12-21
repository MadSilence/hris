import { fireEvent, render, screen } from "@testing-library/react";
import { OffTodayToggle } from "./OffTodayToggle";

describe("OffTodayToggle", () => {
  it("is hidden while nobody is off, or while the count is still coming", () => {
    const { container, rerender } = render(<OffTodayToggle count={0} on={false} onChange={jest.fn()} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<OffTodayToggle count={undefined} on={false} onChange={jest.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("speaks of one person in the singular", () => {
    render(<OffTodayToggle count={1} on={false} onChange={jest.fn()} />);
    expect(screen.getByRole("button", { name: "1 person off today" })).toHaveAttribute("aria-pressed", "false");
  });

  it("turns on from the link, and off from the pill or its clear button", () => {
    const onChange = jest.fn();
    const { rerender } = render(<OffTodayToggle count={3} on={false} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "3 people off today" }));
    expect(onChange).toHaveBeenLastCalledWith(true);

    rerender(<OffTodayToggle count={3} on onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "3 people off today" }));
    expect(onChange).toHaveBeenLastCalledWith(false);
    onChange.mockClear();
    fireEvent.click(screen.getByRole("button", { name: "Show everyone" }));
    expect(onChange).toHaveBeenCalledWith(false);
  });

  it("stays as a pill while on, even once nobody is left off, so it can be switched off", () => {
    render(<OffTodayToggle count={0} on onChange={jest.fn()} />);
    expect(screen.getByRole("button", { name: "Show everyone" })).toBeInTheDocument();
  });
});
