import { act, fireEvent, render, screen } from "@testing-library/react";
import { RestoreUnit } from "./RestoreUnit";
import type { UnitKind, UnitNode } from "./unitKind";

const mockRestore = jest.fn();
let mockRestoreImpact: object;
jest.mock("@/components/modules/settings/shared/unitLifecycle", () => ({
  useRestoreUnit: () => ({ mutateAsync: mockRestore }),
  useUnitRestoreImpact: () => ({ data: mockRestoreImpact, isFetching: false, isError: false, error: null }),
}));

const child: UnitNode = { id: "inbound", name: "Inbound", parentId: "sales", status: "ACTIVE" };
const sales: UnitNode = { id: "sales", name: "Sales", parentId: null, status: "ACTIVE", children: [child] };
const operations: UnitNode = { id: "ops", name: "Operations", status: "ACTIVE" };
const kinds: UnitKind[] = ["departments", "teams"];

beforeEach(() => {
  jest.clearAllMocks();
  mockRestore.mockResolvedValue(undefined);
});

describe("restoring a department", () => {
  it("restores the archived units above it by default", async () => {
    mockRestoreImpact = { archivedUnits: [], pausedRules: [], archivedParents: [{ id: "commercial", name: "Commercial" }] };
    render(<RestoreUnit kind="departments" unit={sales} allUnits={[sales, operations]} onFinished={jest.fn()} />);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Unarchive" })); });

    expect(mockRestore).toHaveBeenCalledWith({ id: "sales", restoreUnitIds: [], placement: { placement: "RESTORE_PARENTS" } });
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
  });
});
