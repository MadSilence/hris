import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { partialMock } from "@/test/types";
import type { LeaveType, TimeOffPolicy } from "@/models/timeOff";
import { LeaveTypeCategory, LeaveTypeIcon, LeaveTypeStatus } from "@/api/modules/timeOff/leaveTypes/dto";
import { TimeOffPolicyStatus } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { CategoriesDialog } from "./CategoriesDialog";

const mockCreate = jest.fn();
const mockUpdate = jest.fn();
const mockMove = jest.fn();
const mockArchive = jest.fn();
const mockRemove = jest.fn();
jest.mock("../../hooks/useCreateLeaveType", () => ({ useCreateLeaveType: () => ({ mutateAsync: mockCreate }) }));
jest.mock("../../hooks/useUpdateLeaveType", () => ({ useUpdateLeaveType: () => ({ mutateAsync: mockUpdate }) }));
jest.mock("../../hooks/useRestoreLeaveType", () => ({ useRestoreLeaveType: () => ({ mutate: jest.fn(), isPending: false }) }));
jest.mock("../../hooks/useArchiveLeaveType", () => ({ useArchiveLeaveType: () => ({ mutateAsync: mockArchive, isPending: false, error: null }) }));
jest.mock("../../hooks/useLeaveTypeArchiveImpact", () => ({
  useLeaveTypeArchiveImpact: (_id: string, movingTo: string | null) => ({
    data: {
      people: [], notShown: 0, activePolicies: [], twoNotShown: 0,
      twoPolicies: movingTo ? [{ userId: "a", personName: "Ada Lovelace", policies: ["Old", "New"] }] : [],
    },
    isLoading: false, error: null,
  }),
}));
jest.mock("../../hooks/useLeaveTypeListChanges", () => ({
  useReorderLeaveTypes: () => ({ mutate: jest.fn() }),
  useMoveAndArchiveLeaveType: () => ({ mutateAsync: mockMove, isPending: false, error: null }),
  useDeleteLeaveType: () => ({ mutateAsync: mockRemove }),
}));

const type = (name: string, position: number, extra: Partial<LeaveType> = {}) =>
  partialMock<LeaveType>({
    id: name, name, position, version: 3, description: null, icon: LeaveTypeIcon.Beach,
    status: LeaveTypeStatus.Active, category: LeaveTypeCategory.Vacation, ...extra,
  });
const types = [
  type("Vacation", 0),
  type("Training", 1, { category: LeaveTypeCategory.Other, icon: LeaveTypeIcon.Graduation }),
  type("Other", 2, { category: LeaveTypeCategory.Other }),
  type("Moving", 3, { status: LeaveTypeStatus.Archived, deletable: true }),
  type("Jury duty", 4, { status: LeaveTypeStatus.Archived, deletable: false }),
];
const policies = [
  partialMock<TimeOffPolicy>({ id: "p1", name: "Study leave", leaveTypeId: "Training", status: TimeOffPolicyStatus.Active, people: 14 }),
  partialMock<TimeOffPolicy>({ id: "p3", name: "Exam days", leaveTypeId: "Training", status: TimeOffPolicyStatus.Off, people: 6 }),
  partialMock<TimeOffPolicy>({ id: "p2", name: "Old", leaveTypeId: "Jury duty", status: TimeOffPolicyStatus.Archived }),
];
const open = () => render(<CategoriesDialog types={types} policies={policies} onClose={jest.fn()} />);

describe("CategoriesDialog", () => {
  beforeEach(() => {
    for (const mock of [mockCreate, mockUpdate, mockMove, mockArchive, mockRemove]) mock.mockReset().mockResolvedValue({});
  });

  it("saves a name when its field is left, with the version it was opened with", async () => {
    open();
    const field = screen.getByRole("textbox", { name: "Name of Training" });
    fireEvent.change(field, { target: { value: "Learning" } });
    fireEvent.blur(field);
    await waitFor(() => expect(mockUpdate).toHaveBeenCalledWith(
      { id: "Training", name: "Learning", description: null, category: null, version: 3 },
    ));
  });

  it("keeps a refused name in its field with the reason", async () => {
    mockUpdate.mockRejectedValue(new Error("That name is taken."));
    open();
    const field = screen.getByRole("textbox", { name: "Name of Training" });
    fireEvent.change(field, { target: { value: "Vacation" } });
    fireEvent.blur(field);
    expect(await screen.findByText(/name is taken/)).toBeInTheDocument();
    expect(field).toHaveValue("Vacation");
  });

  it("saves nothing for a name put back with Escape or left as it was", () => {
    open();
    const field = screen.getByRole("textbox", { name: "Name of Training" });
    field.focus();
    fireEvent.change(field, { target: { value: "Lear" } });
    fireEvent.keyDown(field, { key: "Escape" });
    expect(field).toHaveValue("Training");
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("changes the icon from the picker", () => {
    open();
    fireEvent.click(screen.getByRole("button", { name: "Change the icon of Training" }));
    fireEvent.click(screen.getByRole("button", { name: "Sun" }));
    expect(mockUpdate).toHaveBeenCalledWith(expect.objectContaining({ id: "Training", icon: LeaveTypeIcon.Sun, name: "Training" }));
  });

  it("adds a category from a new row, and drops the row left empty", async () => {
    open();
    fireEvent.click(screen.getByRole("button", { name: "Add a category" }));
    fireEvent.blur(screen.getByRole("textbox", { name: "New category" }));
    expect(screen.queryByRole("textbox", { name: "New category" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Add a category" }));
    const field = screen.getByRole("textbox", { name: "New category" });
    fireEvent.change(field, { target: { value: "Bereavement" } });
    fireEvent.blur(field);
    await waitFor(() => expect(screen.queryByRole("textbox", { name: "New category" })).toBeNull());
    expect(mockCreate).toHaveBeenCalledWith(expect.objectContaining({ name: "Bereavement", category: LeaveTypeCategory.Other }));
  });

  it("moves the policies that are on, to Other unless told otherwise, and archives", async () => {
    open();
    fireEvent.click(screen.getByRole("button", { name: "Archive Training" }));
    const dialog = screen.getByRole("dialog", { name: "Archive Training?" });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(within(dialog).getByText("Study leave")).toBeInTheDocument();
    expect(within(dialog).getByText("14 people")).toBeInTheDocument();
    expect(within(dialog).getByText("Exam days")).toBeInTheDocument();
    expect(within(dialog).getByText("Off")).toBeInTheDocument();
    expect(within(dialog).getByText(/^1 person already has a policy in Other\. After the move they’ll have two there\./)).toBeInTheDocument();
    expect(within(dialog).queryByText("Old · New")).toBeNull();
    fireEvent.click(within(dialog).getByRole("button", { name: "See who" }));
    expect(within(dialog).getByText("Old · New")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Move and archive" }));
    await waitFor(() => expect(mockMove).toHaveBeenCalledWith({ id: "Training", targetId: "Other" }));
    expect(mockArchive).not.toHaveBeenCalled();
  });

  it("offers Delete only on an archived category nothing was ever in", async () => {
    open();
    fireEvent.click(screen.getByRole("button", { name: /^Archived/ }));
    expect(screen.getByText("Nothing in it")).toBeInTheDocument();
    expect(screen.getByText("1 archived policy")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete Jury duty" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Delete Moving" }));
    fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(mockRemove).toHaveBeenCalledWith({ id: "Moving" }));
  });
});
