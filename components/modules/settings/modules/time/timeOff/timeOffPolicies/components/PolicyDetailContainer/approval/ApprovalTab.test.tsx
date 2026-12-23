import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { TimeOffPolicyApproverType } from "@/api/modules/timeOff/timeOffPolicyApprovalSettings/dto";
import type { TimeOffPolicyApprovalSettings } from "@/models/timeOff";
import { emptySegment } from "@/models/segment/Segment";
import { ApprovalTab } from "./ApprovalTab";

let mockSettings: TimeOffPolicyApprovalSettings;
const mockUpdate = jest.fn();
const mockPeople = [
  { id: "u1", firstName: "Lena", lastName: "Novak", email: "lena@acme.test" },
  { id: "u2", firstName: "Peter", lastName: "Brown", email: "peter@acme.test" },
];

jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyApprovalSettings/hooks/useTimeOffPolicyApprovalSettings", () => ({
  useTimeOffPolicyApprovalSettings: () => ({ data: mockSettings, error: null, dataUpdatedAt: 1 }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyApprovalSettings/hooks/useUpdateTimeOffPolicyApprovalSettings", () => ({
  useUpdateTimeOffPolicyApprovalSettings: () => ({ mutateAsync: mockUpdate, isPending: false }),
}));
jest.mock("@/components/modules/settings/modules/roles/hooks/useRoles", () => ({ useRoles: () => ({ data: [{ id: "admin", name: "Admin" }] }) }));
jest.mock("@/components/modules/organization/hooks/useUserFields/useUserFields", () => ({ useUserFields: () => ({ data: [], isLoading: false }) }));
jest.mock("@/components/audience/AudienceBuilder", () => ({ AudienceBuilder: () => null }));
jest.mock("@/components/audience/FilterPopover", () => ({ FilterPopover: () => null }));
jest.mock("@/components/audience/hooks/useSegmentResolve", () => ({
  useSegmentResolve: () => ({ items: mockPeople, total: 2, isLoading: false, error: null, hasNextPage: false }),
}));
jest.mock("./useApprovalWords", () => ({
  ...jest.requireActual<object>("./useApprovalWords"),
  usePeopleById: () => Object.fromEntries(mockPeople.map((one) => [one.id, one])),
}));

const manager = { id: "s1", approverType: TimeOffPolicyApproverType.Manager, approverUserId: null, approvalOrder: 1 };
const settings = (over: Partial<TimeOffPolicyApprovalSettings> = {}): TimeOffPolicyApprovalSettings => ({
  policyId: "p1", configured: true, approvalRequired: true, approvalMode: "SEQUENTIAL", requiredApprovalsCount: null,
  fallbackRoleId: "admin", fallbackRoleName: "Admin", approvers: [manager], rules: [], ...over,
});
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const sent = () => mockUpdate.mock.calls.at(-1)?.[0];

beforeEach(() => {
  mockUpdate.mockReset().mockResolvedValue({});
  mockSettings = settings();
});

describe("ApprovalTab", () => {
  it("adds approvers in order and asks how several decide", async () => {
    render(<ApprovalTab policyId="p1" canEdit />);
    expect(screen.queryByText("How they approve")).toBeNull();
    press("Add a person");
    expect(screen.queryByRole("button", { name: /^Their manager Each/ })).toBeNull();
    press(/Peter Brown/);
    expect(screen.getByText("How they approve")).toBeInTheDocument();
    press("Save");
    await waitFor(() => expect(mockUpdate).toHaveBeenCalled());
    expect(sent()).toMatchObject({
      policyId: "p1", approvalRequired: true, approvalMode: "SEQUENTIAL", fallbackRoleId: "admin", noFallbackRole: false, rules: [],
      approvers: [
        { approverType: "MANAGER", approverUserId: null, approvalOrder: 1 },
        { approverType: "SPECIFIC_USER", approverUserId: "u2", approvalOrder: 2 },
      ],
    });
  });

  it("does not save with nobody to approve, and sends no approvers when it is approved by itself", async () => {
    render(<ApprovalTab policyId="p1" canEdit />);
    press("Remove Their manager");
    press("Save");
    expect(screen.getByText("Add who approves, or pick Auto-approved.")).toBeInTheDocument();
    expect(mockUpdate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("radio", { name: /Auto-approved/ }));
    press("Save");
    await waitFor(() => expect(mockUpdate).toHaveBeenCalled());
    expect(sent()).toMatchObject({ approvalRequired: false, approvers: [] });
  });

  it("makes a rule for picked people, named after them", async () => {
    render(<ApprovalTab policyId="p1" canEdit />);
    expect(screen.getByText("Everyone uses the rule above")).toBeInTheDocument();
    press("Add a rule");
    const window = screen.getByRole("dialog", { name: "Who is this rule for?" });
    fireEvent.click(within(window).getByRole("radio", { name: "Pick people" }));
    fireEvent.click(within(window).getByRole("button", { name: "Next" }));
    expect(within(window).getByText("Give the rule a name.")).toBeInTheDocument();
    fireEvent.click(within(window).getByRole("checkbox", { name: /Lena Novak/ }));
    fireEvent.click(within(window).getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("radio", { name: /Auto-approved/ }));
    fireEvent.click(screen.getByRole("button", { name: "Save rule" }));
    expect(screen.getByRole("button", { name: "Lena Novak" })).toBeInTheDocument();
    press("Save");
    await waitFor(() => expect(mockUpdate).toHaveBeenCalled());
    expect(sent().rules).toEqual([expect.objectContaining({ id: null, name: "Lena Novak", people: ["u1"], conditions: null, approvalRequired: false })]);
  });

  it("asks before it drops a rule that was being changed", () => {
    render(<ApprovalTab policyId="p1" canEdit />);
    press("Add a rule");
    fireEvent.change(screen.getByLabelText("Rule name"), { target: { value: "Sales" } });
    press("Cancel");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });

  it("reads as text for somebody who may not change it", () => {
    mockSettings = settings({
      approvers: [manager, { id: "s2", approverType: TimeOffPolicyApproverType.SpecificUser, approverUserId: "u2", approvalOrder: 2 }],
      rules: [{
        id: "r1", name: "Sales", people: null, conditions: emptySegment(), approvalRequired: true, approvalMode: "SEQUENTIAL",
        requiredApprovalsCount: null, approvers: [manager],
      }],
    });
    render(<ApprovalTab policyId="p1" canEdit={false} />);
    expect(screen.getByText("One after another")).toBeInTheDocument();
    expect(screen.getByText("Peter Brown")).toBeInTheDocument();
    expect(screen.getByText("Sales")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
