import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { AttributeType } from "@/models/attribute";
import type { ObjectFieldDef } from "@/models/attribute/objectFields";
import { GroupFieldEditor } from "./GroupFieldEditor";

jest.mock("@/components/modules/currencies/hooks", () => ({ useAllowedCurrencies: () => undefined }));

const relationship: ObjectFieldDef = {
  key: "relationship", label: "Relationship", type: AttributeType.SELECT, sortOrder: 0, options: ["Partner", "Friend"], ownWords: true,
};

const Harness: React.FC<{ start?: string; field?: ObjectFieldDef; onChange: (value: unknown) => void }> = ({ start, field = relationship, onChange }) => {
  const [value, setValue] = React.useState<unknown>(start);
  return (
    <GroupFieldEditor
      field={field}
      label="Relationship"
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange(next);
      }}
    />
  );
};

const menu = () => screen.getByRole("combobox", { name: "Relationship" });
const words = () => screen.queryByRole("textbox", { name: "Relationship, in your own words" });

describe("a choice that keeps the person's own words", () => {
  it("opens a text field for Other, and only for Other", () => {
    const onChange = jest.fn();
    render(<Harness onChange={onChange} />);
    expect(words()).not.toBeInTheDocument();
    fireEvent.click(menu());
    fireEvent.click(screen.getByRole("option", { name: "Other" }));
    expect(onChange).toHaveBeenLastCalledWith("Other");
    expect(words()).toHaveValue("");

    fireEvent.change(words()!, { target: { value: "Friend" } });
    fireEvent.change(words()!, { target: { value: "Friend of the family" } });
    expect(onChange).toHaveBeenLastCalledWith("Friend of the family");
    fireEvent.change(words()!, { target: { value: "" } });
    expect(onChange).toHaveBeenLastCalledWith("Other");

    fireEvent.click(menu());
    fireEvent.click(screen.getByRole("option", { name: "Partner" }));
    expect(onChange).toHaveBeenLastCalledWith("Partner");
    expect(words()).not.toBeInTheDocument();
  });

  it("shows stored words in the text field", () => {
    render(<Harness start="Aunt" onChange={jest.fn()} />);
    expect(menu()).toHaveValue("Other");
    expect(words()).toHaveValue("Aunt");
  });

  it("offers no Other where the choice does not take own words", () => {
    render(<Harness field={{ ...relationship, ownWords: undefined }} onChange={jest.fn()} />);
    fireEvent.click(menu());
    expect(screen.queryByRole("option", { name: "Other" })).not.toBeInTheDocument();
  });
});

it.each(["DE", "Germany"])("shows the country kept as %s", (start) => {
  render(<Harness start={start} field={{ key: "country", label: "Country", type: AttributeType.COUNTRY, sortOrder: 0 }} onChange={jest.fn()} />);
  expect(menu()).toHaveValue("Germany");
});
