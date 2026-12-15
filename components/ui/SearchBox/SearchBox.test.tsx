import { fireEvent, render, screen } from "@testing-library/react";
import { SearchBox } from "./SearchBox";

/** A search box names what it searches, and a filled one clears with the × inside it. */
describe("SearchBox", () => {
  it("names what it searches, and shows its × only while there is something to clear", () => {
    const onChange = jest.fn();
    const { rerender } = render(<SearchBox value="" onChange={onChange} searchIn="peopleSection" />);
    expect(screen.getByRole("textbox")).toHaveAttribute("placeholder", "Search in People");
    expect(screen.getByRole("textbox")).toHaveAccessibleName("Search in People");
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
    rerender(<SearchBox value="contrakt" onChange={onChange} searchIn="peopleSection" />);
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(onChange).toHaveBeenCalledWith("");
  });

  it("takes a name the screen already holds", () => {
    render(<SearchBox value="" onChange={jest.fn()} searchIn={{ name: "Hiring" }} />);
    expect(screen.getByRole("textbox")).toHaveAttribute("placeholder", "Search in Hiring");
  });

  it("lets a caller's width narrow the field, not only its box", () => {
    render(<SearchBox value="" onChange={jest.fn()} searchIn="reports" size="md" className="w-[200px]" />);
    const field = screen.getByRole("textbox");
    expect(field).toHaveClass("w-full");
    expect(field).not.toHaveClass("w-65");
  });
});
