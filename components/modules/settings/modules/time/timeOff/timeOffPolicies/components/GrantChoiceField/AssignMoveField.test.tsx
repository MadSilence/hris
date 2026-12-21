import { fireEvent, render, screen } from "@testing-library/react";
import { AssignMoveField } from "./AssignMoveField";

let mockSame: { people: number; policies: string[] } | null = null;
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffAssignmentImpact", () => ({
  useTimeOffAssignmentImpact: () => ({ data: { selected: 1, withoutApprover: [], withoutHireDate: [], sameType: mockSame } }),
}));

const field = (props: Partial<React.ComponentProps<typeof AssignMoveField>> = {}) =>
  render(<AssignMoveField policyId="p" userIds={["u"]} effectiveFrom="2026-07-02" value={null} onChange={jest.fn()} {...props} />);

describe("AssignMoveField", () => {
  it("asks nothing when nobody has a policy of the type", () => {
    mockSame = null;
    expect(field().container).toBeEmptyDOMElement();
  });

  it("keeps both policies unless somebody chooses to move", () => {
    mockSame = { people: 1, policies: ["Annual leave"] };
    const onChange = jest.fn();
    field({ onChange });
    expect(screen.getByText(/Annual leave/)).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Keep both" })).toBeChecked();
    expect(screen.getAllByRole("radio")).toHaveLength(2);
    fireEvent.click(screen.getByRole("radio", { name: /Move/ }));
    expect(onChange).toHaveBeenCalledWith("NEW_POLICY");
  });

  it("on a move asks what becomes of the days left", () => {
    mockSame = { people: 2, policies: ["Annual leave", "Extra leave"] };
    const onChange = jest.fn();
    field({ onChange, value: "NEW_POLICY", userIds: ["a", "b", "c"] });
    expect(screen.getAllByRole("radio")).toHaveLength(5);
    fireEvent.click(screen.getByRole("radio", { name: /on their own/ }));
    expect(onChange).toHaveBeenCalledWith("OLD_POLICY");
    fireEvent.click(screen.getByRole("radio", { name: "Keep both" }));
    expect(onChange).toHaveBeenCalledWith(null);
  });
});
