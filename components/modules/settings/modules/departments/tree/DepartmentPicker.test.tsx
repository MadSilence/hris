import { fireEvent, render, screen } from "@testing-library/react";
import type { DepartmentTreeNode } from "@/models/departments";
import { DepartmentPicker } from "./DepartmentPicker";

const node = (id: string, name: string, children: DepartmentTreeNode[] = []) =>
  ({ id, name, status: "ACTIVE", children }) as unknown as DepartmentTreeNode;
const tree = [node("t", "Technology", [node("e", "Engineering")]), node("c", "Corporate")];
const shown = () => screen.getAllByRole("option").map((one) => one.textContent);

describe("picking the parent department", () => {
  it("says the way to the picked one, and opens with it in sight", () => {
    render(<DepartmentPicker tree={tree} value="e" onChange={jest.fn()} />);
    expect(screen.getByText(/Technology ›/)).toBeInTheDocument();
    fireEvent.mouseDown(screen.getByRole("combobox"));
    expect(shown()).toEqual(["None, it’s a top-level department", "Technology", "Engineering", "Corporate"]);
    expect(screen.getByRole("option", { name: "Engineering" })).toHaveAttribute("aria-selected", "true");
  });

  it("searches what is folded, and takes the match on Enter", () => {
    const onChange = jest.fn();
    render(<DepartmentPicker tree={tree} value={null} onChange={onChange} />);
    const field = screen.getByRole("combobox");
    fireEvent.mouseDown(field);
    fireEvent.change(field, { target: { value: "engin" } });
    expect(shown()).toEqual(["Technology", "Engineering"]);
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("e");
  });

  it("starts a search with the letter typed on the closed field, not with the name in it", () => {
    render(<DepartmentPicker tree={tree} value="e" onChange={jest.fn()} />);
    const field = screen.getByRole("combobox");
    fireEvent.change(field, { target: { value: "Engineeringcorp" } });
    expect(field).toHaveValue("corp");
    expect(shown()).toEqual(["Corporate"]);
  });

  it("goes back to the top level", () => {
    const onChange = jest.fn();
    render(<DepartmentPicker tree={tree} value="e" onChange={onChange} />);
    fireEvent.mouseDown(screen.getByRole("combobox"));
    fireEvent.click(screen.getByRole("option", { name: /None/ }));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("leaves Escape to the list, not to the dialog around it", () => {
    const outside = jest.fn();
    render(<div onKeyDown={outside}><DepartmentPicker tree={tree} value={null} onChange={jest.fn()} /></div>);
    const field = screen.getByRole("combobox");
    fireEvent.mouseDown(field);
    fireEvent.keyDown(field, { key: "Escape" });
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
    expect(outside).not.toHaveBeenCalled();
  });
});
