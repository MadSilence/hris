import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import RolesTable from "./RolesTable";
import { partialMock } from "@/test/types";
import { Role } from "@/models/role/Role";
import type { PausedRule, PlannedMove } from "@/models/archive";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@/components/modules/settings/modules/roles/hooks/useRoleDeleteImpact", () => ({
  useRoleDeleteImpact: () => ({ data: undefined, isLoading: false, error: null }),
}));
let mockImpact: { automations: string[]; planned: PlannedMove[] } | undefined;
let mockPaused: PausedRule[] = [];
jest.mock("@/components/modules/archive/useArchiveImpact", () => ({
  useArchiveImpact: () => ({ data: mockImpact, isLoading: false, isError: false }),
  useRestoreImpact: () => ({ data: { pausedRules: mockPaused }, isLoading: false, isError: false }),
}));
// The reader's rights on roles, per test: EDIT and MANAGE unless a test narrows them.
let granted: string[] = ["EDIT", "MANAGE"];
jest.mock("@/components/auth/useAccess", () => ({
  useCanAccess: (_resource: string, action: string) => granted.includes(action),
}));
beforeEach(() => {
  granted = ["EDIT", "MANAGE"];
  mockImpact = undefined;
  mockPaused = [];
});
// The dropdown renders its content inline here; what matters is the React tree.
jest.mock("@/components/desact/dropdown-menu", () => ({
  DropdownMenu: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  DropdownMenuContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuItem: ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) => (
    <button type="button" onClick={onClick}>{children}</button>
  ),
  DropdownMenuSeparator: () => <hr/>,
}));

const role = partialMock<Role>({ id: "r1", name: "Contractor", userCount: 3, archived: false });

/*
  Archiving takes the role from everybody who holds it, so it confirms first
  and says how many people lose it.
*/
describe("RolesTable archive", () => {
  it("asks first, naming how many people lose the role", async () => {
    const onArchiveRole = jest.fn().mockResolvedValue(undefined);
    render(<RolesTable roleRows={[role]} rolesLoading={false} onArchiveRole={onArchiveRole}/>);

    fireEvent.click(screen.getByText("Archive"));

    expect(onArchiveRole).not.toHaveBeenCalled();
    expect(screen.getByText(/taken from 3 people/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Archive" }));

    await waitFor(() => expect(onArchiveRole).toHaveBeenCalledWith("r1", true));
  });

  it("keeps the dialog open with the refusal when archiving fails", async () => {
    const onArchiveRole = jest.fn().mockRejectedValue(new Error("Archive refused"));
    render(<RolesTable roleRows={[role]} rolesLoading={false} onArchiveRole={onArchiveRole}/>);

    fireEvent.click(screen.getByText("Archive"));
    fireEvent.click(screen.getByRole("button", { name: "Archive" }));

    expect(await screen.findByText("Archive refused")).toBeInTheDocument();
  });
});

describe("RolesTable consequences", () => {
  it("names what the archive pauses and what it cancels", () => {
    mockImpact = {
      automations: ["Give contractors a badge"],
      planned: [{ userId: "u1", personName: "Anna Berg", date: "2027-02-01", kind: "START" }],
    };
    render(<RolesTable roleRows={[role]} rolesLoading={false} onArchiveRole={jest.fn()}/>);
    fireEvent.click(screen.getByText("Archive"));

    expect(screen.getByText(/Give contractors a badge/)).toBeInTheDocument();
    expect(screen.getByText(/^Anna Berg: assignment starting on /)).toBeInTheDocument();
  });

  it("names the flows that stay paused after a restore", () => {
    mockPaused = [{ id: "a1", name: "Give contractors a badge", wouldGive: null, firstPeople: [], broken: null }];
    render(<RolesTable roleRows={[{ ...role, archived: true }]} rolesLoading={false} onArchiveRole={jest.fn()}/>);
    fireEvent.click(screen.getByText("Unarchive"));

    expect(screen.getByText(/Give contractors a badge/)).toBeInTheDocument();
  });

  it("offers Archive only on a live role and Unarchive only on an archived one", () => {
    const { rerender } = render(<RolesTable roleRows={[role]} rolesLoading={false} onArchiveRole={jest.fn()}/>);
    expect(screen.queryByText("Unarchive")).not.toBeInTheDocument();
    rerender(<RolesTable roleRows={[{ ...role, archived: true }]} rolesLoading={false} onArchiveRole={jest.fn()}/>);
    expect(screen.queryByText("Archive")).not.toBeInTheDocument();
    expect(screen.getByText("Unarchive")).toBeInTheDocument();
  });
});

/* The mandatory Admin role: marked, and its ⋯ offers neither Rename, Archive nor Delete — hidden, not greyed. */
describe("RolesTable mandatory Admin", () => {
  it("marks Admin and hides what cannot work on it", () => {
    const admin = partialMock<Role>({ id: "r-admin", name: "Admin", userCount: 1, archived: false, isAdmin: true });
    render(<RolesTable roleRows={[admin]} rolesLoading={false}/>);

    expect(screen.getByText("Mandatory")).toBeInTheDocument();
    expect(screen.getByText("Duplicate")).toBeInTheDocument();
    expect(screen.queryByText("Rename")).not.toBeInTheDocument();
    expect(screen.queryByText("Archive")).not.toBeInTheDocument();
    expect(screen.queryByText("Delete")).not.toBeInTheDocument();
  });
});
