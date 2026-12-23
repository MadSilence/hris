import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { LeaveTypeCategory, LeaveTypeIcon } from "@/api/modules/timeOff/leaveTypes/dto";
import { TimeOffPolicyApproverType } from "@/api/modules/timeOff/timeOffPolicyApprovalSettings/dto";
import type { LeaveType, TimeOffPolicy } from "@/models/timeOff";
import { partialMock } from "@/test/types";
import { defaultPolicyWizardValues } from "../wizard/policyWizardTypes";
import { AddPolicy } from "./AddPolicy";

const mockCreate = jest.fn();
const mockSave = jest.fn();
const mockActivate = jest.fn();
const mockParts = jest.fn();
let mockActivateIt = false;

jest.mock("../../hooks/useCreateTimeOffPolicy", () => ({ useCreateTimeOffPolicy: () => ({ mutateAsync: mockCreate }) }));
jest.mock("../../hooks/useSaveTimeOffPolicy", () => ({ useSaveTimeOffPolicy: () => ({ mutateAsync: mockSave }) }));
jest.mock("../../hooks/useActivateTimeOffPolicy", () => ({ useActivateTimeOffPolicy: () => ({ mutateAsync: mockActivate }) }));
jest.mock("../../hooks/useTimeOffPolicies", () => ({ useInvalidateTimeOffPoliciesQuery: () => jest.fn() }));
jest.mock("../../actions/setPolicyPartsSetUpAction", () => ({ setPolicyPartsSetUpAction: (input: unknown) => mockParts(input) }));
jest.mock("../usePolicyValues", () => ({
  usePolicyValues: () => ({ values: { ...defaultPolicyWizardValues, name: "Annual leave", version: 7, grantingModeLocked: true }, error: null, retry: jest.fn() }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyApprovalSettings/hooks/useTimeOffPolicyApprovalSettings", () => ({
  useTimeOffPolicyApprovalSettings: () => ({ data: {
    configured: true, approvalRequired: true, approvalMode: "ALL", requiredApprovalsCount: null, fallbackRoleId: null, fallbackRoleName: null,
    approvers: [{ id: "s1", approverType: TimeOffPolicyApproverType.DepartmentLead, approverUserId: null, approvalOrder: 1 }],
    rules: [],
  } }),
}));
jest.mock("../wizard", () => ({
  ...jest.requireActual<object>("../wizard/policyWizardTypes"),
  PolicyWizardModal: ({ startValues, onSaveAction }: { startValues?: object; onSaveAction: (values: object, how: object) => Promise<void> }) => (
    <div>
      <pre data-test="start">{JSON.stringify(startValues ?? null)}</pre>
      <button
        type="button"
        onClick={() => void onSaveAction({ ...defaultPolicyWizardValues, name: "New" }, { activate: mockActivateIt, done: ["name", "days"] }).catch(() => {})}
      >
        save window
      </button>
    </div>
  ),
}));

const sick = partialMock<LeaveType>({ id: "sick", name: "Sick", icon: LeaveTypeIcon.Sun, category: LeaveTypeCategory.Sick });
const vacation = partialMock<LeaveType>({ id: "vac", name: "Vacation", icon: LeaveTypeIcon.Beach, category: LeaveTypeCategory.Vacation });
const annual = partialMock<TimeOffPolicy>({ id: "p1", name: "Annual leave", color: "berry" });
const open = (category = vacation, policies = [annual]) => {
  const onClose = jest.fn();
  render(<AddPolicy category={category} categories={[sick, vacation]} policies={policies} onClose={onClose} />);
  return onClose;
};
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const start = () => JSON.parse(screen.getByTestId("start").textContent ?? "null");

beforeEach(() => {
  jest.clearAllMocks();
  mockActivateIt = false;
  mockCreate.mockResolvedValue({ data: { id: "new" } });
  mockSave.mockResolvedValue({});
  mockActivate.mockResolvedValue({});
  mockParts.mockResolvedValue({ status: "SUCCESS" });
});

describe("AddPolicy", () => {
  it("starts a sick policy hidden from colleagues and approved by the manager, and keeps how far a draft got", async () => {
    const onClose = open(sick);
    press("Next");
    expect(start()).toEqual({ hiddenFromEmployees: true });
    press("save window");
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mockCreate).toHaveBeenCalledWith(expect.objectContaining({ leaveTypeId: "sick", status: "DRAFT" }));
    expect(mockSave).toHaveBeenCalledWith(expect.objectContaining({
      id: "new", approval: expect.objectContaining({ approvers: [expect.objectContaining({ approverType: "MANAGER" })] }),
    }));
    expect(mockParts).toHaveBeenCalledWith({ id: "new", parts: ["NAME", "DAYS"] });
    expect(mockActivate).not.toHaveBeenCalled();
  });

  it("goes on with the policy an earlier try made", async () => {
    mockActivateIt = true;
    mockSave.mockRejectedValueOnce(new Error("down"));
    const onClose = open();
    press("Next");
    press("save window");
    await waitFor(() => expect(mockSave).toHaveBeenCalledTimes(1));
    press("save window");
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(mockActivate).toHaveBeenCalledWith({ id: "new" });
  });

  it("copies a policy with who approves it, under a name of its own", async () => {
    open();
    fireEvent.click(screen.getByRole("radio", { name: /Copy a policy/ }));
    press("Next");
    expect(screen.getByText("Pick a policy to copy.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("combobox", { name: "Policy to copy" }));
    fireEvent.click(screen.getByRole("option", { name: /Annual leave/ }));
    press("Next");
    await screen.findByTestId("start");
    expect(start()).toMatchObject({ name: "Annual leave copy", grantingModeLocked: false });
    expect(start()).not.toHaveProperty("version");
    press("save window");
    await waitFor(() => expect(mockSave).toHaveBeenCalledWith(expect.objectContaining({
      approval: expect.objectContaining({ approvers: [expect.objectContaining({ approverType: "DEPARTMENT_LEAD" })] }),
    })));
  });

  it("opens with the way to start in focus, not with the list of categories open", () => {
    open();
    expect(screen.getByRole("radio", { name: /From scratch/ })).toHaveFocus();
    expect(screen.queryByRole("option")).toBeNull();
  });

  it("closes on Cancel and offers no copy where there is nothing to copy", () => {
    const onClose = open(vacation, []);
    expect(screen.queryByRole("radio", { name: /Copy a policy/ })).toBeNull();
    press("Cancel");
    expect(onClose).toHaveBeenCalled();
  });
});
