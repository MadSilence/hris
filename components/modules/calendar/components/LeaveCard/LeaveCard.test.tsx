import { render, screen } from "@testing-library/react";

import type { CompanyCalendarAbsence } from "@/models/calendar";
import { LeaveCard } from "./LeaveCard";

const leave = (over: Partial<CompanyCalendarAbsence> = {}): CompanyCalendarAbsence => ({
  userId: "u1",
  startDate: "2026-11-16",
  endDate: "2026-11-20",
  status: "APPROVED",
  policyName: "Annual leave",
  policyColor: "blue",
  // Friday's leave, and Monday is a holiday of theirs.
  backOn: "2026-11-24",
  ...over,
});

describe("the board's leave card", () => {
  it("says a length in days, never in working days", () => {
    render(<LeaveCard absence={leave({ requestId: "r1", amount: 5, unit: "DAYS", countingMode: "WORKING_DAYS" })} />);
    expect(screen.getByText(/^5 days · back Tue, 24 Nov/)).toBeInTheDocument();
    expect(screen.getByText("Approved")).toBeInTheDocument();
  });

  it("is reduced for a reader who may not see the time off: no status, length or comment", () => {
    render(<LeaveCard absence={leave()} onApprove={jest.fn()} />);
    expect(screen.getByText("Annual leave")).toBeInTheDocument();
    expect(screen.getByText(/^Back Tue, 24 Nov/)).toBeInTheDocument();
    expect(screen.queryByText("Approved")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("says Away for a private policy", () => {
    render(<LeaveCard absence={leave({ policyName: undefined, policyColor: undefined })} />);
    expect(screen.getByText("Away")).toBeInTheDocument();
  });

  it("says Approve anyway beside a mark when it goes against the policy", () => {
    const { rerender } = render(
      <LeaveCard absence={leave({ requestId: "r1", amount: 5, unit: "DAYS", status: "PENDING" })} onApprove={jest.fn()} againstPolicy />,
    );
    expect(screen.getByRole("button", { name: "Approve anyway" })).toBeInTheDocument();
    expect(screen.getByText("Outside the policy")).toBeInTheDocument();

    rerender(<LeaveCard absence={leave({ requestId: "r1", amount: 5, unit: "DAYS", status: "PENDING" })} onApprove={jest.fn()} />);
    expect(screen.getByRole("button", { name: "Approve" })).toBeInTheDocument();
    expect(screen.queryByText("Outside the policy")).not.toBeInTheDocument();
  });
});
