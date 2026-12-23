import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { LeaveTypeCategory, LeaveTypeStatus } from "@/api/modules/timeOff/leaveTypes/dto";
import {
  TimeOffAwayLimit,
  TimeOffBusyTimeBehavior,
  TimeOffBusyTimeRecurrence,
  TimeOffBusyTimeScope,
  type TimeOffBusyTimeDTO,
} from "@/api/modules/timeOff/timeOffBusyTimes/dto";
import { BusyTimeDialog } from "./BusyTimeDialog";
import { emptyBusyTime } from "./busyTimeForm";

const mockSave = jest.fn();
const mockDelete = jest.fn();
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffBusyTimes/hooks/useSaveTimeOffBusyTime", () => ({
  useSaveTimeOffBusyTime: () => ({ mutateAsync: mockSave, isPending: false, error: null }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffBusyTimes/hooks/useDeleteTimeOffBusyTime", () => ({
  useDeleteTimeOffBusyTime: () => ({ mutateAsync: mockDelete, isPending: false, error: null, reset: jest.fn() }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/leaveTypes/hooks/useLeaveTypes", () => ({
  useLeaveTypes: () => ({ data: mockTypes, isError: false }),
}));
jest.mock("@/components/modules/settings/modules/teams/hooks/useTeams/useTeams", () => ({
  useTeams: () => ({ data: [{ id: "t1", name: "Design", status: "ACTIVE" }], isLoading: false, isError: false }),
}));

const mockTypes = [
  { id: "v", name: "Vacation", category: LeaveTypeCategory.Vacation, status: LeaveTypeStatus.Active },
  { id: "p", name: "Parental", category: LeaveTypeCategory.Parental, status: LeaveTypeStatus.Active },
  { id: "s", name: "Sick", category: LeaveTypeCategory.Sick, status: LeaveTypeStatus.Active },
];

const closed: TimeOffBusyTimeDTO = {
  id: "b1", name: "Year-end close", startDate: "2027-12-28", endDate: "2027-12-31",
  recurrence: TimeOffBusyTimeRecurrence.Yearly, awayLimit: TimeOffAwayLimit.Nobody, limitValue: null,
  scope: TimeOffBusyTimeScope.Company, units: [], leaveTypes: [{ id: "v", name: "Vacation" }],
  behavior: TimeOffBusyTimeBehavior.Block, note: null, version: 3,
};

beforeEach(() => {
  mockSave.mockReset().mockResolvedValue({});
  mockDelete.mockReset().mockResolvedValue({});
});

const add = () => fireEvent.click(screen.getByRole("button", { name: "Add" }));

describe("BusyTimeDialog", () => {
  it("says what a closed day still needs, and keeps the window open", () => {
    const onClose = jest.fn();
    render(<BusyTimeDialog initial={emptyBusyTime("NOBODY")} onClose={onClose} />);
    add();
    expect(screen.getByText("Add a name")).toBeInTheDocument();
    expect(screen.getAllByRole("alert").map((one) => one.textContent)).toEqual(["Add a name", "Pick the days"]);
    expect(mockSave).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("sends a limit that holds always, warns, and covers everything but sick leave", async () => {
    const onClose = jest.fn();
    render(<BusyTimeDialog initial={emptyBusyTime("FEW")} onClose={onClose} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Name" }), { target: { value: " Enough people " } });
    fireEvent.click(screen.getByRole("radio", { name: "% of them" }));
    fireEvent.change(screen.getByRole("textbox", { name: "How many can be away at once" }), { target: { value: "20" } });
    expect(screen.getByRole("checkbox", { name: "Sick" })).toBeDisabled();
    add();
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mockSave).toHaveBeenCalledWith({
      id: undefined, name: "Enough people", startDate: null, endDate: null, recurrence: "NONE", awayLimit: "PERCENT",
      limitValue: 20, scope: "COMPANY", unitIds: [], leaveTypeIds: ["v", "p"], behavior: "WARN", note: null, version: null,
    });
  });

  it("asks for a team when it is for some teams, and refuses more than 100 percent", () => {
    render(<BusyTimeDialog initial={emptyBusyTime("FEW")} onClose={jest.fn()} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Name" }), { target: { value: "x" } });
    fireEvent.click(screen.getByRole("radio", { name: "Some teams" }));
    fireEvent.click(screen.getByRole("radio", { name: "% of them" }));
    fireEvent.change(screen.getByRole("textbox", { name: "How many can be away at once" }), { target: { value: "101" } });
    add();
    expect(screen.getByText("Pick at least one team")).toBeInTheDocument();
    expect(screen.getByText("At least one person, or 1 to 100 percent, can be away")).toBeInTheDocument();
    expect(mockSave).not.toHaveBeenCalled();
  });

  it("opens on its name, not on Delete", () => {
    render(<BusyTimeDialog busyTime={closed} onClose={jest.fn()} />);
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus();
  });

  it("saves an opened one with its version, and deletes it only after asking", async () => {
    const onClose = jest.fn();
    render(<BusyTimeDialog busyTime={closed} onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(mockSave).toHaveBeenCalled());
    expect(mockSave.mock.calls[0][0]).toMatchObject({
      id: "b1", version: 3, startDate: "2027-12-28", endDate: "2027-12-31", recurrence: "YEARLY", leaveTypeIds: ["v"], behavior: "BLOCK",
    });

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(mockDelete).not.toHaveBeenCalled();
    expect(screen.getByText("Delete Year-end close?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(mockDelete).toHaveBeenCalledWith({ id: "b1" }));
  });
});
