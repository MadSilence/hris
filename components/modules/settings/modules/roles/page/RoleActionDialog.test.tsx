import { render, screen } from "@testing-library/react";
import type { RoleDeleteImpactDTO } from "@/api/modules/roles/dto/RoleDeleteImpactDTO";
import type { Role } from "@/models/role/Role";
import { partialMock } from "@/test/types";
import { RoleActionDialog, type RoleDialog } from "./RoleActionDialog";

const restoreImpact = jest.fn();
jest.mock("@/components/modules/archive", () => ({
  ArchiveConsequencesNotice: () => null,
  PausedRulesNotice: () => null,
  useArchiveImpact: () => ({ isLoading: false }),
  useRestoreImpact: () => restoreImpact(),
}));
const deleteImpact = jest.fn();
jest.mock("../hooks/useRoleDeleteImpact", () => ({ useRoleDeleteImpact: () => deleteImpact() }));
const idle = { mutateAsync: jest.fn(), isPending: false, error: null };
jest.mock("../hooks/Role/useArchiveRoleAction/useArchiveRoleAction", () => ({ useArchiveRoleAction: () => idle }));
jest.mock("../hooks/Role/useDeleteRoleAction/useDeleteRoleAction", () => ({ useDeleteRoleAction: () => idle }));
jest.mock("../hooks/Role/useDuplicateRoleAction/useDuplicateRoleAction", () => ({ useDuplicateRoleAction: () => idle }));
jest.mock("../hooks/Role/useRenameRoleAction/useRenameRoleAction", () => ({ useRenameRoleAction: () => idle }));

/** Held by people who have not joined: the page's own count leaves them out. */
const twoInvited = partialMock<RoleDeleteImpactDTO>({ peopleCount: 2, peopleLosingLastRole: 0, holders: ["Ann Lee", "Bob Lee"] });

const open = (kind: RoleDialog, userCount: number) =>
  render(
    <RoleActionDialog
      kind={kind}
      role={partialMock<Role>({ id: "r1", name: "Payroll", userCount })}
      allRoles={[]}
      onClose={jest.fn()}
      onDuplicated={jest.fn()}
      onDeleted={jest.fn()}
    />,
  );

describe("archiving and restoring a role people have", () => {
  beforeEach(() => deleteImpact.mockReset().mockReturnValue({ isLoading: false }));

  it("says they lose the role and what it lets them do", () => {
    deleteImpact.mockReturnValue({ data: twoInvited, isLoading: false });
    open("archive", 0);
    expect(screen.getByText("2 people lose this role and what it lets them do. You can bring it back from Archived.")).toBeInTheDocument();
    expect(screen.getByText("Who: Ann Lee, Bob Lee.")).toBeInTheDocument();
  });

  it("counts nobody before the count is read", () => {
    deleteImpact.mockReturnValue({ isLoading: true });
    open("archive", 3);
    expect(screen.getByText("Checking what depends on this role…")).toBeInTheDocument();
    expect(screen.queryByText(/people lose this role/)).not.toBeInTheDocument();
  });

  it("deletes with the number of everybody who has it", () => {
    deleteImpact.mockReturnValue({ data: twoInvited, isLoading: false });
    open("delete", 0);
    expect(screen.getByText(/^2 people/)).toBeInTheDocument();
  });

  it("restores with the number of everybody who has it", () => {
    restoreImpact.mockReturnValue({ data: { peopleCount: 2, holders: ["Ann Lee", "Bob Lee"], pausedRules: [] }, isError: false });
    open("restore", 0);
    expect(screen.getByText("2 people get the access of this role back at once.")).toBeInTheDocument();
  });

  it("says how many people get the access back, and names them", () => {
    restoreImpact.mockReturnValue({ data: { peopleCount: 3, holders: ["Ann Lee", "Bob Lee"], pausedRules: [] }, isError: false });
    open("restore", 3);
    expect(screen.getByText("3 people get the access of this role back at once.")).toBeInTheDocument();
    expect(screen.getByText(/Ann Lee, Bob Lee and 1 more/)).toBeInTheDocument();
  });

  it("does not claim that nobody gets it back when the count could not be read", () => {
    restoreImpact.mockReturnValue({ data: undefined, isError: true });
    open("restore", 0);
    expect(screen.getByText(/could not be checked/)).toBeInTheDocument();
  });
});
