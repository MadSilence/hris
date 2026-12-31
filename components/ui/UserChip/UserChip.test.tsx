import { render, screen } from "@testing-library/react";

import UserChip from "./UserChip";

describe("UserChip", () => {
  it("opens the person's profile, and on hover only the name takes the accent text — no pill behind it", () => {
    render(<UserChip id="u-1" name="Ivan Kovačević" />);

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/organization/people/u-1/personal");
    expect(link.className).not.toMatch(/before:bg|hover:before|hover:underline/);
    expect(screen.getAllByText("Ivan Kovačević").some((el) => el.className.includes("group-hover/chip:text-accent-text"))).toBe(true);
  });

  it("takes the initials from the name shown", () => {
    render(<UserChip name="Kate van Dyke" />);

    expect(screen.getByText("KD")).toBeInTheDocument();
  });

  it("is plain text without an id", () => {
    render(<UserChip name="A former colleague" />);

    expect(screen.queryByRole("link")).toBeNull();
  });
});
