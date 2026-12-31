import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { TimeOffPolicyStatus } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { timeOffPolicyDto } from "@/test/fixtures/timeOffPolicy";
import { partialMock } from "@/test/types";
import type { EmployeeTimeOffBalance } from "@/models/timeOff";
import { AssignTimeOffPolicyModal } from "./AssignTimeOffPolicyModal";

const mockCreate = jest.fn();
const mockAsk = jest.fn();
let mockImpact: unknown;
let mockMaySeeSettings = true;
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => mockMaySeeSettings }));
jest.mock("@/components/modules/settings/modules/time/timeOff/leaveTypes/hooks/useLeaveTypes", () => ({
  useLeaveTypes: () => ({ data: [{ id: "vac", name: "Vacation" }, { id: "sick", name: "Sick" }] }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useCreateTimeOffPolicyAssignment", () => ({
  useCreateTimeOffPolicyAssignment: () => ({ mutateAsync: mockCreate, isPending: false }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffAssignmentImpact", () => ({
  useTimeOffAssignmentImpact: () => ({ data: mockImpact }),
  useAskTimeOffAssignmentImpact: () => mockAsk,
}));
jest.mock(
  "@/components/modules/timeOff/balances/hooks/useEmployeeTimeOffBalancesByUser",
  () => ({ useInvalidateEmployeeTimeOffBalancesQuery: () => jest.fn() }),
);

const policy = (id: string, over: Partial<ReturnType<typeof timeOffPolicyDto>> = {}) =>
  timeOffPolicyDto({ id, name: id, leaveTypeId: "vac", status: TimeOffPolicyStatus.Active, yearlyQuota: 20, ...over });
const open = (policies = [policy("Annual leave")], balances: EmployeeTimeOffBalance[] = [], firstName: string | null = "Rūta") => {
  const onClose = jest.fn();
  render(<AssignTimeOffPolicyModal userId="u1" firstName={firstName} policies={policies} balances={balances} onCloseAction={onClose} />);
  return onClose;
};
const pick = (name: string | RegExp) => fireEvent.click(screen.getByRole("checkbox", { name }));
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  mockCreate.mockReset().mockResolvedValue({});
  mockImpact = undefined;
  mockAsk.mockReset().mockImplementation(async () => mockImpact ?? { selected: 1, withoutApprover: [], withoutHireDate: [] });
  mockMaySeeSettings = true;
});

describe("AssignTimeOffPolicyModal", () => {
  it("asks for a policy, then gives it from the day", async () => {
    const onClose = open([policy("Annual leave"), policy("Unpaid", { unlimitedQuota: true, paid: false }), policy("Old", { status: TimeOffPolicyStatus.Draft })]);
    expect(screen.getByRole("dialog", { name: "Assign policies to Rūta" })).toBeInTheDocument();
    expect(screen.getByText("Rūta gets them from")).toBeInTheDocument();
    expect(screen.getByText("No limit · unpaid")).toBeInTheDocument();
    expect(screen.getAllByRole("checkbox")).toHaveLength(2);
    press("Assign policies");
    expect(screen.getByText("Pick a policy")).toBeInTheDocument();
    expect(mockCreate).not.toHaveBeenCalled();
    pick("Annual leave");
    press("Assign policy");
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mockCreate).toHaveBeenCalledWith(expect.objectContaining({ policyId: "Annual leave", userId: "u1", effectiveTo: null, firstPeriodGrant: null }));
  });

  it("fades the policy they have", () => {
    open([policy("Annual leave")], [partialMock<EmployeeTimeOffBalance>({ policyId: "Annual leave" })]);
    expect(screen.getByRole("checkbox", { name: "Annual leave" })).toBeDisabled();
    expect(screen.getByText("Already has it")).toBeInTheDocument();
  });

  it("stays open with the choice when it could not", async () => {
    mockCreate.mockRejectedValueOnce(new Error(""));
    const onClose = open();
    pick("Annual leave");
    press("Assign policy");
    expect(await screen.findByText("We couldn’t assign Annual leave. Try again")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Annual leave" })).toBeChecked();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("puts many under their categories, with a search", () => {
    open([...["A", "B", "C", "D", "E"].map((id) => policy(id)), policy("Sick leave", { leaveTypeId: "sick" }), policy("Flu", { leaveTypeId: "sick" })]);
    expect(within(screen.getByRole("region", { name: "Sick" })).getAllByRole("checkbox")).toHaveLength(2);
    fireEvent.change(screen.getByRole("textbox", { name: "Find a policy" }), { target: { value: "sick" } });
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    fireEvent.change(screen.getByRole("textbox", { name: "Find a policy" }), { target: { value: "zzz" } });
    expect(screen.getByText("Nothing called “zzz”")).toBeInTheDocument();
  });

  it("leads to Settings when no policy is on, for whoever may open them", () => {
    open([policy("Draft", { status: TimeOffPolicyStatus.Draft })], [], null);
    expect(screen.getByRole("dialog", { name: "Assign policies to yourself" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open Time off settings" })).toHaveAttribute("href", "/settings/time/leave-type");
    expect(screen.queryByRole("button", { name: /^Assign/ })).toBeNull();
  });

  describe("when they already have a policy of the kind", () => {
    beforeEach(() => {
      mockImpact = {
        selected: 1, withoutApprover: [], withoutHireDate: [],
        sameType: { people: 1, person: { userId: "u1", firstName: "Rūta", lastName: null }, policies: ["Old leave"], left: 4, unit: "DAYS" },
      };
    });
    it("asks inside the policy, and gives nothing until it is answered", async () => {
      const onClose = open();
      pick("Annual leave");
      expect(screen.getByText("Rūta already has Old leave")).toBeInTheDocument();
      press("Assign policy");
      expect(await screen.findByText("Choose one")).toBeInTheDocument();
      expect(mockCreate).not.toHaveBeenCalled();
      await waitFor(() => expect(screen.getByRole("radio", { name: "Switch to the new policy" })).toBeEnabled());
      fireEvent.click(screen.getByRole("radio", { name: "Switch to the new policy" }));
      press("Assign policy");
      await waitFor(() => expect(onClose).toHaveBeenCalled());
      expect(mockCreate).toHaveBeenCalledWith(expect.objectContaining({ policyId: "Annual leave", switchPolicy: true }));
    });
  });

  it("gives every ticked policy, and stays with the one it could not", async () => {
    mockCreate.mockImplementation(async ({ policyId }: { policyId: string }) => {
      if (policyId === "Sick leave") throw new Error("");
    });
    const onClose = open([policy("Annual leave"), policy("Sick leave"), policy("Parental")]);
    pick("Annual leave");
    pick("Sick leave");
    press("Assign 2 policies");
    expect(await screen.findByText("We couldn’t assign Sick leave. Try again")).toBeInTheDocument();
    expect(mockCreate).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("checkbox", { name: "Annual leave" })).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: "Sick leave" })).toBeChecked();
    expect(onClose).not.toHaveBeenCalled();
    mockCreate.mockResolvedValue({});
    press("Assign policy");
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mockCreate).toHaveBeenCalledTimes(3);
  });

  it("assigns nothing when it cannot tell whether they have one", async () => {
    mockAsk.mockRejectedValueOnce(new Error("No connection"));
    open();
    pick("Annual leave");
    press("Assign policy");
    expect(await screen.findByText("No connection")).toBeInTheDocument();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("sends what was chosen for a period already running", async () => {
    mockImpact = {
      withoutApprover: [], withoutHireDate: [],
      firstPeriod: { people: 1, nextPeriod: "2027-01-01", unit: "DAYS", policyChoice: "WHOLE_PERIOD", grants: [{ choice: "PRORATED", least: 2, most: 2 }] },
    };
    open();
    pick("Annual leave");
    fireEvent.click(screen.getByRole("radio", { name: "2 days, the share ahead" }));
    press("Assign policy");
    await waitFor(() => expect(mockCreate).toHaveBeenCalledWith(expect.objectContaining({ firstPeriodGrant: "PRORATED" })));
  });
});
