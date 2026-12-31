import { render, screen } from "@testing-library/react";
import { RequiredLabel } from "@/components/ui/RequiredLabel";

describe("RequiredLabel", () => {
  it("stars what must be filled without touching the field's name", () => {
    render(<><RequiredLabel htmlFor="a" required>Name</RequiredLabel><input id="a" /></>);
    expect(screen.getByText("Name").querySelector(".text-required-mark")).not.toBeNull();
    expect(screen.getByRole("textbox", { name: "Name" })).toBeInTheDocument();
  });

  it("says nothing on an optional field", () => {
    render(<RequiredLabel htmlFor="a">Note</RequiredLabel>);
    expect(screen.getByText("Note").innerHTML).toBe("Note");
  });
});
