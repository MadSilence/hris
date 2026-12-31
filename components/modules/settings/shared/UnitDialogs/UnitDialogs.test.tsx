import { act, fireEvent, render, screen } from "@testing-library/react";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { RestoreUnit } from "./RestoreUnit";
import type { UnitKind, UnitNode } from "./unitKind";

const mockRestore = jest.fn();
const mockArchive = jest.fn();
let mockRestoreImpact: object;
jest.mock("@/components/modules/settings/shared/unitLifecycle", () => ({
  useArchiveUnit: () => ({ mutateAsync: mockArchive }),
  useRestoreUnit: () => ({ mutateAsync: mockRestore }),
  useUnitRestoreImpact: () => ({ data: mockRestoreImpact, isFetching: false, isError: false, error: null }),
}));

jest.mock("@/lib/feedback/undoToast", () => ({ showUndoToast: jest.fn() }));

const child: UnitNode = { id: "inbound", name: "Inbound", parentId: "sales", status: "ACTIVE" };
const sales: UnitNode = { id: "sales", name: "Sales", parentId: null, status: "ACTIVE", children: [child] };
const operations: UnitNode = { id: "ops", name: "Operations", status: "ACTIVE" };
const kinds: UnitKind[] = ["departments", "teams"];

beforeEach(() => {
  jest.clearAllMocks();
  mockRestore.mockResolvedValue(undefined);
  mockArchive.mockResolvedValue(undefined);
});

describe("restoring a department", () => {
  it("restores the archived units above it by default", async () => {
    mockRestoreImpact = { archivedUnits: [], pausedRules: [], archivedParents: [{ id: "commercial", name: "Commercial" }] };
    render(<RestoreUnit kind="departments" unit={sales} allUnits={[sales, operations]} onFinished={jest.fn()} />);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Unarchive" })); });

    expect(mockRestore).toHaveBeenCalledWith({ id: "sales", restoreUnitIds: [], placement: { placement: "RESTORE_PARENTS" } });
    expect(showUndoToast).not.toHaveBeenCalled();
  });
});

describe.each(kinds)("restoring one of the %s", (kind) => {
  it("restores at once when there is nothing to choose or to say", async () => {
    mockRestoreImpact = { archivedUnits: [], pausedRules: [], archivedParents: [] };
    await act(async () => {
      render(<RestoreUnit kind={kind} unit={sales} allUnits={[sales, operations]} onFinished={jest.fn()} />);
    });

    expect(mockRestore).toHaveBeenCalledWith({ id: "sales", restoreUnitIds: undefined, placement: undefined });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    expect(showUndoToast).toHaveBeenCalledWith(expect.objectContaining({ message: "Sales unarchived", name: "Sales" }));
    await jest.mocked(showUndoToast).mock.calls[0][0].onUndo();
    expect(mockArchive.mock.calls).toEqual([[{ id: "sales" }]]);
  });
});
