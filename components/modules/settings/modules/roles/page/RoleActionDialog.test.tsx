import { render, screen } from "@testing-library/react";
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
jest.mock("../hooks/useRoleDeleteImpact", () => ({ useRoleDeleteImpact: () => ({ isLoading: false }) }));
const idle = { mutateAsync: jest.fn(), isPending: false, error: null };
jest.mock("../hooks/Role/useArchiveRoleAction/useArchiveRoleAction", () => ({ useArchiveRoleAction: () => idle }));
jest.mock("../hooks/Role/useDeleteRoleAction/useDeleteRoleAction", () => ({ useDeleteRoleAction: () => idle }));
jest.mock("../hooks/Role/useDuplicateRoleAction/useDuplicateRoleAction", () => ({ useDuplicateRoleAction: () => idle }));
jest.mock("../hooks/Role/useRenameRoleAction/useRenameRoleAction", () => ({ useRenameRoleAction: () => idle }));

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
  it("says they lose the role and what it lets them do", () => {
    open("archive", 3);
    expect(screen.getByText("3 people lose this role and what it lets them do. You can bring it back from Archived.")).toBeInTheDocument();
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
