import { render, screen } from "@testing-library/react";

import type { TextFieldCoverage } from "@/models/textFields";
import { ERROR_MESSAGES, messageForCode } from "@/lib/errors/errorMessages";
import { offeredFields } from "./coverage";
import { MessageField } from "./MessageField";

const field = (name: string, missing: string[] = [], missingCount = missing.length, visible = true): TextFieldCoverage => ({ name, visible, missingCount, missing });

const show = (coverage: TextFieldCoverage[], value = "As a {jobTitle}") =>
  render(<MessageField aria-label="Message" readers="people" coverage={coverage} value={value} onChange={jest.fn()} />);

describe("MessageField", () => {
  it("offers what everyone chosen has, and only the sure fields while nobody is", () => {
    expect(offeredFields(null)).toEqual(["firstName", "lastName", "fullName", "companyName"]);
    expect(offeredFields([field("office"), field("jobTitle", ["Bob"]), field("firstName"), field("department", [], 0, false)])).toEqual(["firstName", "office"]);
  });

  it.each([
    [["Peter Jones"], 1, "Remove Job title, Peter Jones doesn’t have one"],
    [["Peter Jones", "Lucy White"], 2, "Remove Job title, Peter Jones and Lucy White don’t have one"],
    [["Peter Jones", "Lucy White", "Bob Stone"], 7, "Remove Job title, Peter Jones, Lucy White and 5 more don’t have one"],
  ])("names who lacks a field already in the text: %j", (names, count, said) => {
    show([field("jobTitle", names, count)]);
    expect(screen.getByRole("alert")).toHaveTextContent(said);
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
    // The server refuses with the same sentence.
    expect(messageForCode("TF00001", undefined, ["jobTitle", names[0], names[1] ?? "", String(count)])).toBe(`${said}.`);
    expect(ERROR_MESSAGES.TF00002).toBeDefined();
  });

  it("one person: neither the list nor its hint", () => {
    const { rerender } = show([field("firstName")], "Hi");
    expect(screen.getByText("Type / to insert a field")).toBeInTheDocument();
    rerender(<MessageField aria-label="Message" readers="one" value="Hi" onChange={jest.fn()} />);
    expect(screen.queryByText("Type / to insert a field")).toBeNull();
  });
});
