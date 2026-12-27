import { render, screen } from "@testing-library/react";
import { SettingsTabs } from "./SettingsTabs";

it("marks one tab as current, and moves the mark with the address", () => {
  const tabs = ["Parental", "Unpaid"].map((label) => ({ id: label, label, href: `/${label}` }));
  const { rerender } = render(<SettingsTabs label="Categories" tabs={tabs} current="Parental" />);
  expect(screen.getByRole("link", { name: "Parental" })).toHaveAttribute("aria-current", "page");
  rerender(<SettingsTabs label="Categories" tabs={tabs} current="Unpaid" />);
  expect(screen.getByRole("link", { name: "Parental" })).not.toHaveAttribute("aria-current");
  expect(screen.getByRole("link", { name: "Parental" })).not.toHaveClass("bg-accent-subtle");
  expect(screen.getByRole("link", { name: "Unpaid" })).toHaveClass("bg-accent-subtle");
});
