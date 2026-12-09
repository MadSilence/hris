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
  /** The column id is `sys:level`, not "job_level". */
  it("shows the grade in the Level column", () => {
    renderWith("sys:level", "Level", [row({ level: { id: "l1", name: "Senior" } })]);
    expect(screen.getByText("Senior")).toBeInTheDocument();
  });

  /** The type's name, as the profile shows it, not the stored code ("FULL_TIME"). */
  it("shows the employment type in words, and an unknown code as it is", () => {
    renderWith("sys:employment_type", "Employment type", [row({ employmentType: "FULL_TIME" }), row({ id: "u2", employmentType: "SEASONAL" })]);
    expect(screen.getByText("Full-time")).toBeInTheDocument();
    expect(screen.queryByText("FULL_TIME")).toBeNull();
    expect(screen.getByText("SEASONAL")).toBeInTheDocument();
  });
});
