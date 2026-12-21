import { render, screen } from "@testing-library/react";
import type { LeaveTypeArchiveImpactDTO } from "@/api/modules/timeOff/leaveTypes/dto";
import { ArchiveLeaveTypeModal } from "./ArchiveLeaveTypeModal";

let mockData: LeaveTypeArchiveImpactDTO;
jest.mock("@/components/modules/settings/modules/time/timeOff/leaveTypes/hooks/useLeaveTypeArchiveImpact", () => ({
  useLeaveTypeArchiveImpact: () => ({ data: mockData, isLoading: false, error: null, refetch: jest.fn() }),
}));

const open = () =>
  render(
    <ArchiveLeaveTypeModal leaveType={{ id: "lt1", name: "Study leave" }} isLoading={false} onConfirmAction={jest.fn()} onCancelAction={jest.fn()} />,
  );

describe("ArchiveLeaveTypeModal", () => {
  it("names whose waiting requests are canceled and whose approved time off stays", () => {
    mockData = {
      people: [
        { userId: "a", personName: "Anna Berg", waiting: 2, kept: 1 },
        { userId: "b", personName: "Bob Lind", waiting: 0, kept: 1 },
      ],
      notShown: 1,
    };
    open();
    expect(screen.getByText("It touches 3 people")).toBeInTheDocument();
    expect(screen.getByText("2 waiting requests canceled · 1 approved time off stays")).toBeInTheDocument();
    expect(screen.getByText("1 approved time off stays")).toBeInTheDocument();
    expect(screen.getByText("1 more person you cannot see is touched too.")).toBeInTheDocument();
  });

  it("says so when nobody has leave of the type waiting or ahead", () => {
    mockData = { people: [], notShown: 0 };
    open();
    expect(screen.getByText("Nobody has leave of this type waiting or ahead.")).toBeInTheDocument();
  });
});
