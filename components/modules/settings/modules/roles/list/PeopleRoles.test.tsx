import { render, screen } from "@testing-library/react";
import type { Role } from "@/models/role/Role";
import { partialMock } from "@/test/types";
import { PeopleRoles } from "./PeopleRoles";

jest.mock("../page/PersonRolesDialog", () => ({ PersonRolesDialog: () => null }));
let mockPeople: unknown[] = [];
jest.mock("@/components/modules/organization/hooks/usePeopleSearch", () => ({
  usePeopleSearchInfinite: () => ({ data: {}, error: null, isLoading: false, hasNextPage: false, items: mockPeople }),
}));

const roles = [partialMock<Role>({ id: "all", name: "Default user", isDefault: true })];
const person = (over: object) => ({ id: "a", firstName: "Ann", lastName: "Lee", roles: [], mayManage: true, ...over });

it("opens the roles of the people the reader manages, and of nobody else", () => {
  mockPeople = [person({}), person({ id: "b", firstName: "Bo", mayManage: false })];
  render(<PeopleRoles roles={roles} />);
  expect(screen.getByRole("button", { name: /Ann Lee/ })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Bo Lee/ })).toBeNull();
  expect(screen.getAllByText("Default user only")).toHaveLength(2);
});

it("says roles are withheld instead of none, and opens nothing to save over them", () => {
  mockPeople = [person({ roles: null })];
  render(<PeopleRoles roles={roles} />);
  expect(screen.getByText("You cannot see their roles")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Ann Lee/ })).toBeNull();
});
