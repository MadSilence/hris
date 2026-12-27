import { fireEvent, render, screen } from "@testing-library/react";

import { canFillInPlace, TaskFieldInput, type TaskField } from "./TaskFieldInput";

const field = (over: Partial<TaskField>): TaskField => ({
  id: "f1", name: "Has a car", type: "CHECKBOX", isRequired: false, isFilled: false, options: [], ...over,
});
const languages = [{ id: "en", label: "English" }, { id: "lt", label: "Lithuanian" }];

describe("TaskFieldInput", () => {
  it("leaves a Yes / No open until one is picked, and lets an optional one be taken back", () => {
    const onChange = jest.fn();
    const { rerender } = render(<TaskFieldInput field={field({})} value={undefined} onChange={onChange} disabled={false} />);
    expect(screen.getByRole("radio", { name: "Yes" })).not.toBeChecked();
    expect(screen.getByRole("radio", { name: "No" })).not.toBeChecked();

    fireEvent.click(screen.getByRole("radio", { name: "No" }));
    expect(onChange).toHaveBeenLastCalledWith("false");

    rerender(<TaskFieldInput field={field({})} value="false" onChange={onChange} disabled={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Clear Has a car" }));
    expect(onChange).toHaveBeenLastCalledWith("");

    rerender(<TaskFieldInput field={field({ isRequired: true })} value="false" onChange={onChange} disabled={false} />);
    expect(screen.queryByRole("button", { name: "Clear Has a car" })).not.toBeInTheDocument();
  });

  it("gives a long text a large field", () => {
    render(<TaskFieldInput field={field({ name: "Notes", type: "LONG_TEXT" })} value="" onChange={jest.fn()} disabled={false} />);
    expect(screen.getByRole("textbox", { name: /Notes/ }).tagName).toBe("TEXTAREA");
  });

  it("offers a country from the list, the way a profile keeps it", () => {
    const onChange = jest.fn();
    render(<TaskFieldInput field={field({ name: "Nationality", type: "COUNTRY" })} value="" onChange={onChange} disabled={false} />);
    fireEvent.click(screen.getByRole("combobox", { name: /Nationality/ }));
    fireEvent.click(screen.getByRole("option", { name: /Germany/ }));
    expect(onChange).toHaveBeenCalledWith("Germany");
  });

  it.each(["COUNTRY", "LANGUAGE", "TIMEZONE", "CURRENCY"])("asks for a %s in place", (type) => {
    expect(canFillInPlace([field({ type })])).toBe(true);
  });

  it("shows several choices as chips in one list", () => {
    render(<TaskFieldInput field={field({ name: "Languages", type: "MULTI_SELECT", options: languages })} value={["en"]} onChange={jest.fn()} disabled={false} />);
    expect(screen.getByRole("combobox", { name: /Languages/ })).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(screen.getByText("English")).toBeInTheDocument();
  });
});
