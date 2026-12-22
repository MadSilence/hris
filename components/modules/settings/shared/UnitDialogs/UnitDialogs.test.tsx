import { act, fireEvent, render, screen } from "@testing-library/react";
import type { PlannedMove, UnitArchiveConsequences } from "@/models/archive";
import { ArchiveUnitModal } from "./ArchiveUnitModal";
import { RestoreUnit } from "./RestoreUnit";
import type { UnitKind, UnitNode } from "./unitKind";

let mockImpact: UnitArchiveConsequences;
jest.mock("@/components/modules/archive/useArchiveImpact", () => ({
  useUnitArchiveImpact: () => ({ data: mockImpact, isLoading: false, isError: false }),
}));
const mockArchive = jest.fn();
const mockRestore = jest.fn();
let mockRestoreImpact: object;
jest.mock("./useUnitMutations", () => ({
  useArchiveUnit: () => ({ mutateAsync: mockArchive, isPending: false, isError: false }),
  useRestoreUnit: () => ({ mutateAsync: mockRestore }),
  useUnitRestoreImpact: () => ({ data: mockRestoreImpact, isFetching: false, isError: false, error: null }),
}));

const move = (personName: string, kind: PlannedMove["kind"]): PlannedMove => ({ userId: personName, personName, date: "2027-02-01", kind });
const child: UnitNode = { id: "inbound", name: "Inbound", parentId: "sales", status: "ACTIVE", memberCount: 0 };
const sales: UnitNode = { id: "sales", name: "Sales", parentId: null, status: "ACTIVE", memberCount: 0, children: [child] };
const operations: UnitNode = { id: "ops", name: "Operations", status: "ACTIVE", memberCount: 0 };
const kinds: UnitKind[] = ["departments", "teams"];

describe.each(kinds)("the dialogs of %s", (kind) => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockArchive.mockResolvedValue(undefined);
    mockRestore.mockResolvedValue(undefined);
  });

  it("shows what the archive takes: of the whole branch, or of the unit alone when the units below stay", () => {
    mockImpact = {
      name: "Sales",
      automations: ["Welcome"],
      planned: [move("Anna Berg", "START")],
      branch: { automations: ["Welcome", "Inbound kit"], planned: [move("Anna Berg", "START"), move("Bob Lind", "EMPLOYMENT")] },
    };
    render(<ArchiveUnitModal kind={kind} unit={sales} allUnits={[sales, child]} onClose={jest.fn()} onArchived={jest.fn()} />);

    expect(screen.getByText(/^Anna Berg: assignment starting on /)).toBeInTheDocument();
    expect(screen.getByText(/^Bob Lind: move planned for /)).toBeInTheDocument();
    expect(screen.getByText(/Inbound kit/)).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("radio")[1]);

    expect(screen.getByText(/^Anna Berg:/)).toBeInTheDocument();
    expect(screen.queryByText(/^Bob Lind:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Inbound kit/)).not.toBeInTheDocument();
  });

  it("changes nothing on Cancel", () => {
    mockImpact = { name: "Sales", automations: [], planned: [move("Anna Berg", "END")], branch: null };
    const onClose = jest.fn();
    render(<ArchiveUnitModal kind={kind} unit={sales} allUnits={[sales]} onClose={onClose} onArchived={jest.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onClose).toHaveBeenCalled();
    expect(mockArchive).not.toHaveBeenCalled();
  });

  it("restores the archived units above it by default", async () => {
    mockRestoreImpact = { archivedUnits: [], pausedRules: [], archivedParents: [{ id: "commercial", name: "Commercial" }] };
    render(<RestoreUnit kind={kind} unit={sales} allUnits={[sales, operations]} onFinished={jest.fn()} />);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Unarchive" })); });

    expect(mockRestore).toHaveBeenCalledWith({ id: "sales", restoreUnitIds: [], placement: { placement: "RESTORE_PARENTS" } });
  });

  it("restores at once when there is nothing to choose or to say", async () => {
    mockRestoreImpact = { archivedUnits: [], pausedRules: [], archivedParents: [] };
    await act(async () => {
      render(<RestoreUnit kind={kind} unit={sales} allUnits={[sales, operations]} onFinished={jest.fn()} />);
    });

    expect(mockRestore).toHaveBeenCalledWith({ id: "sales", restoreUnitIds: undefined, placement: undefined });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
