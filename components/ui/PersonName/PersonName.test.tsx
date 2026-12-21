import { fireEvent, render, screen } from "@testing-library/react";
import { PersonName, personHref } from "./PersonName";

describe("PersonName", () => {
  it("links the name to the person's profile", () => {
    render(<PersonName id="u-1" name="Ann Lee" />);
    const link = screen.getByRole("link", { name: "Ann Lee" });
    expect(link).toHaveAttribute("href", "/organization/people/u-1/personal");
    expect(link.className).toContain("hover:text-accent-text");
    expect(link.className).not.toContain("hover:underline");
  });

  it("draws children in place of the name", () => {
    render(
      <PersonName id="u-1">
        <b>Ann</b>
      </PersonName>,
    );
    expect(screen.getByRole("link", { name: "Ann" })).toBeInTheDocument();
  });

  it("is plain text without an id or when the reader may not open the person", () => {
    const { rerender } = render(<PersonName id={null} name="Former colleague" />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("Former colleague")).toBeInTheDocument();
    rerender(<PersonName id="u-1" linked={false} name="Ann Lee" />);
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("does not fire the click of the row around it", () => {
    const onRow = jest.fn();
    render(
      <div onClick={onRow}>
        <PersonName id="u-1" name="Ann Lee" />
      </div>,
    );
    fireEvent.click(screen.getByRole("link", { name: "Ann Lee" }));
    expect(onRow).not.toHaveBeenCalled();
  });

  it("escapes the id in the address", () => {
    expect(personHref("a/b")).toBe("/organization/people/a%2Fb/personal");
  });
});
