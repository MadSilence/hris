import { render, screen } from "@testing-library/react";

import PeopleTable from "./PeopleTable";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
import type { UsersSearchItemDTO } from "@/models/user/fields";

const row = (over: Partial<UsersSearchItemDTO>): UsersSearchItemDTO => ({
  id: "u1",
  companyId: "c1",
  firstName: "Anna",
  lastName: "Smith",
  ...over,
});

const renderWith = (columnId: string, label: string, data: UsersSearchItemDTO[]) =>
  render(<PeopleTable data={data} visibleColumns={[{ id: columnId, label, checked: true }]} />);

describe("PeopleTable — computed and derived system columns", () => {
  /** B1: `sys:two_step` is drawn as the status chip, in the reader's words. */
  it.each([
    ["ON", "On"],
    ["ON_REQUIRED", "On, required"],
    ["OFF", "Off"],
    ["OFF_REQUIRED", "Required, not set up"],
  ])("shows two-step login %s as %s", (state, words) => {
    renderWith("sys:two_step", "Two-step login", [row({ twoStep: state })]);
    expect(screen.getByText(words)).toBeInTheDocument();
  });

  it("leaves the two-step cell empty when the reader may not see the field", () => {
    const { container } = renderWith("sys:two_step", "Two-step login", [row({})]);
    expect(container.querySelector('[data-slot="status-badge"]')).toBeNull();
  });

  /** The column id is `sys:level`; the cell once answered only to "job_level" and was always blank. */
  it("shows the grade in the Level column", () => {
    renderWith("sys:level", "Level", [row({ level: { id: "l1", name: "Senior" } })]);
    expect(screen.getByText("Senior")).toBeInTheDocument();
  });

  /** The column showed the stored code ("FULL_TIME") where the profile shows the type's name. */
  it("shows the employment type in words, and an unknown code as it is", () => {
    renderWith("sys:employment_type", "Employment type", [row({ employmentType: "FULL_TIME" }), row({ id: "u2", employmentType: "SEASONAL" })]);
    expect(screen.getByText("Full-time")).toBeInTheDocument();
    expect(screen.queryByText("FULL_TIME")).toBeNull();
    expect(screen.getByText("SEASONAL")).toBeInTheDocument();
  });
});
