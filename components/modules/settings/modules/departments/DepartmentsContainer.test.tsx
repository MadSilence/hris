import { act, fireEvent, render, screen, within } from "@testing-library/react";
import type { DepartmentTreeNode } from "@/models/departments";
import DepartmentsContainer from "./DepartmentsContainer";

let granted: string[] = [];
let mockTree: DepartmentTreeNode[] = [];
const mockMove = jest.fn();
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }) }));
jest.mock("@/models/access", () => ({
  ...jest.requireActual("@/models/access"),
  canAccess: ({ action }: { action: string }) => granted.includes(action),
}));
jest.mock("./hooks/useDepartmentTree/useDepartmentTree", () => ({ useDepartmentTree: () => ({ data: mockTree, isError: false }) }));
jest.mock("./hooks/useMoveDepartment/useMoveDepartment", () => ({ useMoveDepartment: () => ({ mutateAsync: (input: unknown) => { mockMove(input); return Promise.resolve(); } }) }));
const mockHold = jest.fn();
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: (input: unknown) => mockHold(input) }));
jest.mock("@/components/modules/settings/shared/unitLifecycle", () => ({ useRefreshUnits: () => jest.fn() }));
const mockGet = jest.fn();
jest.mock("@/components/clients/apiClient", () => ({ internalApiClient: { get: (path: string) => mockGet(path) } }));
jest.mock("./AddDepartmentDialog", () => ({
  AddDepartmentDialog: ({ parentId }: { parentId: string | null }) => <div>adding inside {parentId ?? "nothing"}</div>,
}));

const node = (id: string, name: string, children: DepartmentTreeNode[] = [], status = "ACTIVE") =>
  ({ id, name, status, parentId: null, children, lead: null, memberCount: 1, totalPeople: 4, version: 0 }) as unknown as DepartmentTreeNode;
const names = () => screen.getAllByRole("row").slice(1).map((row) => within(row).getAllByRole("gridcell")[0].textContent);

describe("Settings › Departments", () => {
  beforeEach(() => {
    granted = ["VIEW", "EDIT"];
    mockTree = [node("t", "Technology", [node("e", "Engineering", [node("b", "Backend")])]), node("o", "Old", [], "ARCHIVED")];
  });

  it("opens one level, links each department to its page, and unfolds on the arrow", () => {
    render(<DepartmentsContainer />);
    expect(names()).toEqual(["Technology1 inside", "Engineering1 inside"]);
    expect(screen.getByRole("link", { name: "Engineering" })).toHaveAttribute("href", "/settings/general/departments/e");
    expect(screen.getByRole("treegrid")).toBeInTheDocument();
    expect(screen.getByText(/^Press Space to pick the row up/)).toBeInTheDocument();
    const unfold = screen.getByRole("button", { name: "Unfold Engineering" });
    expect(unfold).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(unfold);
    expect(names()).toContain("Backend");
    expect(screen.getByRole("button", { name: "Fold Engineering" })).toHaveAttribute("aria-expanded", "true");
  });

  it("lists archived departments flat, each with where it was, and no way to edit", async () => {
    mockTree = [node("t", "Technology", [{ ...node("o", "Old", [], "ARCHIVED"), parentId: "t" }])];
    mockGet.mockResolvedValue({ pausedRules: [], archivedUnits: [], archivedParents: [{ id: "x", name: "Labs" }] });
    mockHold.mockResolvedValue(true);
    render(<DepartmentsContainer />);
    expect(names().join()).not.toContain("Old");
    fireEvent.click(screen.getByRole("button", { name: /Archived\s*1/ }));
    expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
    expect(screen.getAllByRole("cell").slice(0, 2).map((cell) => cell.textContent)).toEqual(["Old", "Technology"]);

    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Unarchive Old" })));
    expect(mockHold).toHaveBeenCalledWith(expect.objectContaining({
      kind: "DEPARTMENT_UNARCHIVE", targetId: "o", payload: { restoreUnitIds: [], placement: "RESTORE_PARENTS" },
      message: "Old unarchived, with Labs above it",
    }));
    // In its place while Undo is still offered, before the server has applied it.
    expect(screen.queryByRole("button", { name: /Archived/ })).toBeNull();
    expect(names()).toEqual(["Technology1 inside", "Old"]);
  });

  it("turns names into plain text while editing, and adds inside the row's department", () => {
    render(<DepartmentsContainer />);
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.getByText("Editing departments")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Engineering" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Add a department inside Engineering" }));
    expect(screen.getByText("adding inside e")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.getByRole("link", { name: "Engineering" })).toBeInTheDocument();
  });

  it("moves a department into the one it is dropped on", async () => {
    const rowOf = (element: Element) => element.closest("[role=row]");
    const rect = jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      const at = screen.queryAllByRole("row").indexOf(rowOf(this) as HTMLElement);
      return new DOMRect(0, Math.max(at, 0) * 50, 400, 50);
    });
    mockTree = [node("t", "Technology"), node("c", "Corporate")];
    render(<DepartmentsContainer />);
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    const at = (type: string, y: number) =>
      new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 20, clientY: y, button: 0 });
    const isPrimary = (event: MouseEvent) => Object.assign(event, { isPrimary: true });
    await act(async () => void screen.getByRole("button", { name: "Drag Corporate" }).dispatchEvent(isPrimary(at("pointerdown", 125))));
    for (const y of [110, 90, 75]) await act(async () => void document.dispatchEvent(at("pointermove", y)));
    await act(async () => void document.dispatchEvent(at("pointerup", 75)));
    rect.mockRestore();

    expect(mockMove).toHaveBeenCalledWith({ id: "c", parentId: "t" });
  });

  it("offers a reader nothing to change", () => {
    granted = ["VIEW"];
    render(<DepartmentsContainer />);
    expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Add department" })).toBeNull();
  });

  it("says where to start when there are none", () => {
    mockTree = [];
    render(<DepartmentsContainer />);
    expect(screen.getByText("No departments yet")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Add department" })).toHaveLength(1);
  });
});
