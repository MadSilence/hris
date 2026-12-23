import { render, screen } from "@testing-library/react";

import PeopleTable, { PeopleSelectableContext, PeopleSkeletonRow } from "./PeopleTable";
import type { UsersSearchItemDTO } from "@/models/user/fields";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));

const people: UsersSearchItemDTO[] = [{ id: "u1", companyId: "c1", firstName: "Anna", lastName: "Smith" }];
const columns = [
  { id: "sys:first_name", label: "Name", checked: true },
  { id: "sys:job", label: "Job title", checked: true },
];

const renderAs = (selectable: boolean) =>
  render(
    <PeopleSelectableContext.Provider value={selectable}>
      <PeopleTable data={people} visibleColumns={columns} />
      <PeopleSkeletonRow index={0} visibleColumns={columns} />
    </PeopleSelectableContext.Provider>,
  );

const cellsPerRow = (container: HTMLElement) =>
  [...container.querySelectorAll("[data-grid-row]")].map((row) => row.children.length);
const tracks = (container: HTMLElement) =>
  container.querySelector<HTMLElement>(".people-grid")!.style.getPropertyValue("--people-columns");

describe("PeopleTable — a reader who cannot pick people", () => {
  it("has no place for the checkbox in the titles, the rows, the skeleton or the grid's columns", () => {
    const { container } = renderAs(false);
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(cellsPerRow(container)).toEqual([2, 2, 2]);
    expect(tracks(container)).not.toMatch(/^40px /);
    expect(container.querySelector('[data-sticky="check"]')).toBeNull();
    expect(container.querySelectorAll('[data-sticky="name"]:first-child')).toHaveLength(2);
  });

  it("keeps the checkbox first for whoever can", () => {
    const { container } = renderAs(true);
    expect(screen.getAllByRole("checkbox")).toHaveLength(2);
    expect(cellsPerRow(container)).toEqual([3, 3, 3]);
    expect(tracks(container)).toMatch(/^40px /);
  });
});
