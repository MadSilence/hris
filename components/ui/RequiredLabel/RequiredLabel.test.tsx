import { render, screen } from "@testing-library/react";
import { FormMarks, RequiredLabel } from "@/components/ui/RequiredLabel";

const star = (name: string) => screen.getByText(name).querySelector(".text-required-mark");
const optional = (name: string) => screen.getByText(name).querySelector("[data-word='Optional']");

type Field = [name: string, required: boolean, sometimes?: boolean];
const Form = ({ fields }: { fields: Field[] }) => (
  <FormMarks>
    {fields.map(([name, required, sometimes]) => (
      <RequiredLabel key={name} htmlFor={name} required={required} sometimes={sometimes}>{name}</RequiredLabel>
    ))}
  </FormMarks>
);

describe("a form's marks", () => {
  it("stars the required when they are fewer or as many, and says nothing on the rest", () => {
    render(<Form fields={[["Name", true], ["Note", false]]} />);
    expect(star("Name")).not.toBeNull();
    expect(optional("Note")).toBeNull();
  });

  it("says Optional when the optional are fewer, and stars nothing", () => {
    render(<><Form fields={[["Name", true], ["Due", true], ["Note", false]]} /><input id="Note" /></>);
    expect(optional("Note")).not.toBeNull();
    expect(star("Name")).toBeNull();
    expect(screen.getByRole("textbox", { name: "Note" })).toBeInTheDocument();
  });

  it("marks nothing when every field is of one kind", () => {
    const { rerender } = render(<Form fields={[["Name", true], ["Due", true]]} />);
    expect(star("Name")).toBeNull();
    rerender(<Form fields={[["Name", false], ["Due", false]]} />);
    expect(optional("Name")).toBeNull();
  });

  it("keeps its marks when a field comes with an answer", () => {
    const always: Field[] = [["Name", true], ["Note", false]];
    const { rerender } = render(<Form fields={always} />);
    rerender(<Form fields={[...always, ["End", true, true], ["Why", true, true]]} />);
    expect(star("Name")).not.toBeNull();
    expect(star("End")).not.toBeNull();
    expect(optional("Note")).toBeNull();
  });

  it("outside a form stars a required field and leaves the others", () => {
    render(<><RequiredLabel required>Name</RequiredLabel><RequiredLabel required={false}>Note</RequiredLabel></>);
    expect(star("Name")).not.toBeNull();
    expect(screen.getByText("Note").innerHTML).toBe("Note");
  });
});
