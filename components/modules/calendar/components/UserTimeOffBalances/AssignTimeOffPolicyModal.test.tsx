import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { partialMock } from "@/test/types";
import type { TimeOffPolicy } from "@/models/timeOff";
import { TimeOffPolicyStatus } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { AssignTimeOffPolicyModal } from "./AssignTimeOffPolicyModal";

const mockCreate = jest.fn();
let mockImpact: unknown;
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useCreateTimeOffPolicyAssignment", () => ({
  useCreateTimeOffPolicyAssignment: () => ({ mutateAsync: mockCreate, isPending: false }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffAssignmentImpact", () => ({
  useTimeOffAssignmentImpact: () => ({ data: mockImpact }),
}));
jest.mock(
  "@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/hooks/useEmployeeTimeOffBalancesByUser",
  () => ({ useInvalidateEmployeeTimeOffBalancesQuery: () => jest.fn() }),
);
// A plain input, so Enter is the browser's own: the real field opens its list on it.
jest.mock("@/components/ui/SearchableSelect", () => ({
  SearchableSelect: ({ onChange }: { onChange: (v: string) => void }) => (
    <input aria-label="policy" onChange={(e) => onChange(e.target.value)} />
  ),
}));

describe("AssignTimeOffPolicyModal", () => {
  it("is a form: Enter assigns the picked policy", async () => {
    mockCreate.mockResolvedValue({});
    const user = userEvent.setup();
    render(
      <AssignTimeOffPolicyModal
        isOpen
        userId="u1"
        policies={[partialMock<TimeOffPolicy>({ id: "p", name: "Annual leave", status: TimeOffPolicyStatus.Active })]}
        balances={[]}
        onCloseAction={jest.fn()}
      />,
    );
    await user.type(screen.getByLabelText("policy"), "p{Enter}");
    await waitFor(() => expect(mockCreate).toHaveBeenCalledTimes(1));
    expect(mockCreate.mock.calls[0][0]).toMatchObject({ policyId: "p", userId: "u1", firstPeriodGrant: null });
  });

  it("moves them off the policy of the type they have, when chosen", async () => {
    mockCreate.mockReset().mockResolvedValue({});
    mockImpact = { withoutApprover: [], withoutHireDate: [], sameType: { people: 1, policies: ["Old leave"] } };
    const user = userEvent.setup();
    render(
      <AssignTimeOffPolicyModal
        isOpen
        userId="u1"
        policies={[partialMock<TimeOffPolicy>({ id: "p", name: "Annual leave", status: TimeOffPolicyStatus.Active })]}
        balances={[]}
        onCloseAction={jest.fn()}
      />,
    );
    await user.type(screen.getByLabelText("policy"), "p");
    await user.click(screen.getByRole("radio", { name: "Move to this policy" }));
    await user.click(screen.getByRole("radio", { name: /carry over$/ }));
    await user.click(screen.getByRole("button", { name: /Assign/ }));
    await waitFor(() => expect(mockCreate).toHaveBeenCalledTimes(1));
    expect(mockCreate.mock.calls[0][0]).toMatchObject({ policyId: "p", moveLeftover: "NOT_COUNTED" });
  });

  it("sends what was chosen for a period already running", async () => {
    mockCreate.mockReset().mockResolvedValue({});
    mockImpact = {
      withoutApprover: [], withoutHireDate: [],
      firstPeriod: { people: 1, nextPeriod: "2027-01-01", unit: "DAYS", policyChoice: "WHOLE_PERIOD", grants: [{ choice: "PRORATED", least: 2, most: 2 }] },
    };
    const user = userEvent.setup();
    render(
      <AssignTimeOffPolicyModal
        isOpen
        userId="u1"
        policies={[partialMock<TimeOffPolicy>({ id: "p", name: "Annual leave", status: TimeOffPolicyStatus.Active })]}
        balances={[]}
        onCloseAction={jest.fn()}
      />,
    );
    await user.type(screen.getByLabelText("policy"), "p");
    await user.click(screen.getByRole("radio", { name: /The share/ }));
    await user.click(screen.getByRole("button", { name: "Assign policy" }));
    await waitFor(() => expect(mockCreate).toHaveBeenCalledTimes(1));
    expect(mockCreate.mock.calls[0][0]).toMatchObject({ firstPeriodGrant: "PRORATED" });
  });
});
