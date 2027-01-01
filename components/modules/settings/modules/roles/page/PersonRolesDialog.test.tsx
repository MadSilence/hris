import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { Role } from "@/models/role/Role";
import { partialMock } from "@/test/types";
import { PersonRolesDialog } from "./PersonRolesDialog";

const mockSave = jest.fn();
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }), useCanAccess: () => true }));
jest.mock("../hooks/Role/useAssignUserRolesAction/useAssignUserRolesAction", () => ({
  useAssignUserRolesAction: () => ({ mutateAsync: mockSave, isPending: false, error: null }),
}));
const mockRole = (part: Partial<Role>): Role => partialMock<Role>({
  systemOwner: false, isDefault: false, isAdmin: false, isManager: false, isTeamLead: false, archived: false, givable: true, ...part,
});
jest.mock("@/components/hooks/useRoles", () => ({
  useRoles: () => ({
    data: [
      mockRole({ id: "hr", name: "HR", description: "Looks after people" }),
      mockRole({ id: "top", name: "Finance", givable: false }),
      mockRole({ id: "all", name: "All employees", isDefault: true }),
      mockRole({ id: "mgr", name: "Manager", isManager: true }),
      mockRole({ id: "old", name: "Old one", archived: true }),
    ],
  }),
}));

const person = { id: "u1", firstName: "Anna", lastName: "Smith", roles: [{ id: "all" }] };
const tick = (name: RegExp) => screen.getByRole("checkbox", { name });

beforeEach(() => mockSave.mockReset().mockResolvedValue(undefined));

it("lists every role with what it is for, and says why some cannot be given", () => {
  render(<PersonRolesDialog person={person} onClose={jest.fn()} />);
  expect(screen.getByRole("dialog", { name: "Anna Smith’s roles" })).toBeInTheDocument();
  expect(screen.getByText("Looks after people")).toBeInTheDocument();
  expect(screen.getAllByRole("checkbox")).toHaveLength(1);
  expect(tick(/^HR/)).toBeEnabled();
  expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
    expect.stringMatching(/^All employees.*Everyone has it/), expect.stringMatching(/^Manager.*Comes with having reports/),
    expect.stringMatching(/^Finance/), expect.stringMatching(/^HR/),
  ]);
  expect(screen.getByText("You can’t give this one")).toBeInTheDocument();
  expect(screen.queryByText("Old one")).not.toBeInTheDocument();
});

it("saves what was ticked and closes", async () => {
  const onClose = jest.fn();
  render(<PersonRolesDialog person={person} onClose={onClose} />);
  fireEvent.click(tick(/^HR/));
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(mockSave).toHaveBeenCalledWith({ userId: "u1", roleIds: ["all", "hr"], currentRoleIds: ["all"] });
});

it("takes an archived role off", async () => {
  render(<PersonRolesDialog person={{ ...person, roles: [{ id: "all" }, { id: "old" }] }} onClose={jest.fn()} />);
  fireEvent.click(tick(/^Old one/));
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(mockSave).toHaveBeenCalledWith({ userId: "u1", roleIds: ["all"], currentRoleIds: ["all", "old"] }));
});
