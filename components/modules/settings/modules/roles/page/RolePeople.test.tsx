import { render, screen, within } from "@testing-library/react";
import type { Role } from "@/models/role/Role";
import { partialMock } from "@/test/types";
import { RolePeople } from "./RolePeople";

jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ user: { id: "me" } }) }));
jest.mock("./useRoleRights", () => ({ useRoleRights: () => ({ mayTake: () => false }) }));
jest.mock("../hooks/Role/useRemoveUserFromRoleAction/useRemoveUserFromRoleAction", () => ({ useRemoveUserFromRoleAction: () => ({ mutateAsync: jest.fn() }) }));
jest.mock("../dialogs/ExportAssignedUsersModal", () => ({ ExportAssignedUsersModal: () => null }));
jest.mock("@/components/audience/assignment/history/AssignmentHistory", () => ({ AssignmentHistoryList: () => null, HistoryToggle: () => null }));
jest.mock("@/components/modules/settings/shared/UserChip/UserChip", () => ({ __esModule: true, default: ({ name }: { name: string }) => <span>{name}</span> }));
jest.mock("../hooks/useRoleUsers", () => ({
  useRoleUsers: () => ({
    data: {}, error: null, isLoading: false, hasNextPage: false,
    items: [
      { id: "a", firstName: "Ann", lastName: "Dated", assignedAt: "2026-12-22T10:00:00", assignedUntil: "2026-12-24" },
      { id: "b", firstName: "Bo", lastName: "Kept", assignedAt: "2026-12-22T10:00:00", assignedUntil: null },
    ],
  }),
}));

it("says the last day of a role given for a while", () => {
  render(<RolePeople role={partialMock<Role>({ id: "r", name: "Payroll", archived: false, systemOwner: false })} />);
  expect(screen.getByText("Until 24 Dec 2026")).toBeInTheDocument();
  expect(screen.getAllByText(/^Until/)).toHaveLength(1);
  expect(within(document.body).getByText("Bo Kept")).toBeInTheDocument();
});
