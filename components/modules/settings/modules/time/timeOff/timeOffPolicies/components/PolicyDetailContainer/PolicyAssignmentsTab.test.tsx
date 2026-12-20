import { useEffect } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { PolicyAssignmentsTab } from "./PolicyAssignmentsTab";
import { TimeOffPolicyAssignmentStatus } from "@/api/modules/timeOff/timeOffPolicyAssignments/dto/TimeOffPolicyAssignmentStatus";

let assignments: unknown[] = [];
const mounts = { count: 0 };
let mockActions: string[] = [];

jest.mock("@/components/auth/useAccess", () => ({
  useCanAccess: (resource: string, action: string) => resource === "PEOPLE.TIME_OFF_POLICIES" && mockActions.includes(action),
}));
beforeEach(() => {
  mockActions = ["VIEW", "EDIT"];
});

jest.mock(
  "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffPolicyAssignments",
  () => ({ useTimeOffPolicyAssignments: () => ({ data: assignments, isLoading: false, error: null }) }),
);
jest.mock(
  "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useEndTimeOffPolicyAssignment",
  () => ({ useEndTimeOffPolicyAssignment: () => ({ mutateAsync: jest.fn(), isPending: false }) }),
);
jest.mock("@/components/audience/assignment/history/AssignmentHistory", () => ({
  AssignmentHistoryList: () => null,
  HistoryToggle: () => null,
}));
jest.mock("@/components/audience/assignment/AssignPeopleModal", () => ({
  AssignPeopleModal: ({ isOpen }: { isOpen: boolean }) => {
    useEffect(() => {
      mounts.count += 1;
    }, []);
    return isOpen ? <div>assign window</div> : null;
  },
}));

/** The first assignment turns the empty state into the list; the open Assign window must not remount and reset. */
describe("PolicyAssignmentsTab — the first assignment", () => {
  it("keeps the open Assign window mounted when the empty state becomes the list", () => {
    assignments = [];
    mounts.count = 0;
    const { rerender } = render(<PolicyAssignmentsTab policyId="p1" policyName="Walk" isArchived={false} />);

    fireEvent.click(screen.getByRole("button", { name: /Assign people/ }));
    expect(screen.getByText("assign window")).toBeInTheDocument();

    assignments = [
      {
        id: "a1",
        userId: "u1",
        status: TimeOffPolicyAssignmentStatus.Active,
        effectiveFrom: "2026-11-01",
        person: { id: "u1", name: "Petr Kastahlod" },
      },
    ];
    rerender(<PolicyAssignmentsTab policyId="p1" policyName="Walk" isArchived={false} />);

    expect(screen.getByText("assign window")).toBeInTheDocument();
    expect(mounts.count).toBe(1);
  });

  it("shows a view-only reader who is assigned, with nothing to assign or end", () => {
    assignments = [
      {
        id: "a1",
        userId: "u1",
        status: TimeOffPolicyAssignmentStatus.Active,
        effectiveFrom: "2026-11-01",
        person: { id: "u1", name: "Petr Kastahlod" },
      },
    ];
    const tab = <PolicyAssignmentsTab policyId="p1" policyName="Walk" isArchived={false} />;
    const { unmount } = render(tab);
    expect(screen.getByRole("button", { name: /^End/ })).toBeInTheDocument();
    unmount();

    mockActions = ["VIEW"];
    render(tab);
    expect(screen.getByText("Petr Kastahlod")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Assign people/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /^End/ })).toBeNull();
  });

  it("writes the start date as a date, not as yyyy-MM-dd", () => {
    assignments = [
      {
        id: "a1",
        userId: "u1",
        status: TimeOffPolicyAssignmentStatus.Active,
        effectiveFrom: "2026-11-01",
        person: { id: "u1", name: "Petr Kastahlod" },
      },
    ];
    render(<PolicyAssignmentsTab policyId="p1" policyName="Walk" isArchived={false} />);

    expect(screen.queryByText(/2026-11-01/)).not.toBeInTheDocument();
    expect(screen.getByText(/1 Nov 2026/)).toBeInTheDocument();
  });
});
