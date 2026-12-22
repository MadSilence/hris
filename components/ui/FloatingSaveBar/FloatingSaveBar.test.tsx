import { fireEvent, render, screen } from "@testing-library/react";
import { FloatingSaveBar } from "./FloatingSaveBar";

const props = { changeCount: 0, isSaving: false, onCancel: jest.fn(), onSave: jest.fn(), label: "Editing roles" };

describe("FloatingSaveBar", () => {
  it("reads Cancel, the count, Save, in that order", () => {
    render(<FloatingSaveBar {...props} changeCount={2} />);
    expect(screen.getByRole("region", { name: "Editing roles" })).toHaveTextContent(/^Cancel2 changesSave/);
  });

  it("counts one change in the singular and says nothing before the first", () => {
    const { rerender } = render(<FloatingSaveBar {...props} />);
    expect(screen.queryByText(/change/)).not.toBeInTheDocument();
    rerender(<FloatingSaveBar {...props} changeCount={1} />);
    expect(screen.getByText("1 change")).toBeInTheDocument();
  });

  it("keeps what the server refused in the bar", () => {
    render(<FloatingSaveBar {...props} changeCount={1} error="A role with this name already exists." />);
    expect(screen.getByRole("alert")).toHaveTextContent("A role with this name already exists.");
  });

  it("saves and cancels", () => {
    render(<FloatingSaveBar {...props} changeCount={1} />);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(props.onSave).toHaveBeenCalledTimes(1);
    expect(props.onCancel).toHaveBeenCalledTimes(1);
  });
});
