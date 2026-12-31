import { ActionError } from "@/lib/errors/ActionError";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { TimeOffPolicyApproverType } from "@/api/modules/timeOff/timeOffPolicyApprovalSettings/dto";
import type { SaveTimeOffPolicyRequest } from "@/api/modules/timeOff/timeOffPolicies/dto";
import type { TimeOffPolicyApprovalSettings } from "@/models/timeOff";
import { emptySegment } from "@/models/segment/Segment";
import { partialMock } from "@/test/types";
import { ApprovalTab } from "./ApprovalTab";

let mockSettings: TimeOffPolicyApprovalSettings;
const mockUpdate = jest.fn();
const mockSaveWhole = jest.fn();
const mockImpact = jest.fn();
const mockPeople = [
  { id: "u1", firstName: "Lena", lastName: "Novak", email: "lena@acme.test" },
  { id: "u2", firstName: "Peter", lastName: "Brown", email: "peter@acme.test" },
];

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }), usePathname: () => "/settings" }));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyApprovalSettings/hooks/useTimeOffPolicyApprovalSettings", () => ({
  useTimeOffPolicyApprovalSettings: () => ({ data: mockSettings, error: null, dataUpdatedAt: 1 }),
  useInvalidateTimeOffPolicyApprovalSettingsQuery: () => async () => undefined,
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyApprovalSettings/hooks/useUpdateTimeOffPolicyApprovalSettings", () => ({
  useUpdateTimeOffPolicyApprovalSettings: () => ({ mutateAsync: mockUpdate, isPending: false }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies", () => ({
  useInvalidateTimeOffPoliciesQuery: () => async () => undefined,
}));
jest.mock("../../../hooks/useSaveTimeOffPolicy", () => ({
  useSaveTimeOffPolicy: () => ({ mutateAsync: mockSaveWhole, isPending: false }),
}));
jest.mock("../../../services/timeOffPoliciesService", () => ({
  timeOffPoliciesService: { changeImpact: (...args: unknown[]) => mockImpact(...args) },
}));
jest.mock("@/components/hooks/useUserFields", () => ({ useUserFields: () => ({ data: [], isLoading: false }) }));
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
  approvers: [manager], rules: [], version: 1, ...over,
});
const rules = partialMock<SaveTimeOffPolicyRequest>({ version: 3 });
const policy = { policyId: "p1", name: "Annual leave", color: "ocean", rules };
const nothingWaits = { completed: [], people: 5, peopleOnPolicy: 0, shortPeriods: 0, notShown: 0, conversion: null, nowShort: {} };
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const sent = () => mockUpdate.mock.calls.at(-1)?.[0];

beforeEach(() => {
  mockUpdate.mockReset().mockResolvedValue({});
  mockSaveWhole.mockReset().mockResolvedValue({});
  mockImpact.mockReset().mockResolvedValue(nothingWaits);
  mockSettings = settings();
});

describe("ApprovalTab", () => {
  it("adds approvers in order and asks how several decide", async () => {
    render(<ApprovalTab {...policy} canEdit />);
    expect(screen.queryByText("How they approve")).toBeNull();
    press("Add a person");
    expect(screen.queryByRole("button", { name: /^Their manager Each/ })).toBeNull();
    press(/Peter Brown/);
    expect(screen.getByText("How they approve")).toBeInTheDocument();
    press("Save");
    await waitFor(() => expect(mockUpdate).toHaveBeenCalled());
    expect(sent()).toMatchObject({
      policyId: "p1", approvalRequired: true, approvalMode: "SEQUENTIAL", rules: [],
      approvers: [
        { approverType: "MANAGER", approverUserId: null, approvalOrder: 1 },
        { approverType: "SPECIFIC_USER", approverUserId: "u2", approvalOrder: 2 },
      ],
    });
  });

  it("moves onto what somebody else saved first and keeps the approver added here", async () => {
    mockUpdate.mockImplementationOnce(async () => {
      mockSettings = settings({ version: 2, approvalMode: "ALL" });
      throw new ActionError({ code: "E00409" });
    });
    const { rerender } = render(<ApprovalTab {...policy} canEdit />);
    press("Add a person");
    press(/Peter Brown/);
    press("Save");
    expect(await screen.findByText("Somebody else saved this page. Your changes are kept below.")).toBeInTheDocument();
    rerender(<ApprovalTab {...policy} canEdit />);
    press("Save");
    await waitFor(() => expect(mockUpdate).toHaveBeenCalledTimes(2));
    expect(sent()).toMatchObject({ version: 2, approvers: [{ approverType: "MANAGER" }, { approverUserId: "u2" }] });
  });

  it("asks about waiting requests a shorter chain leaves with nobody to approve them", async () => {
    mockImpact.mockResolvedValue({
      ...nothingWaits,
      completed: [{ requestId: "r1", userId: "u1", personName: "Lena Novak", startDate: "2027-03-01", endDate: "2027-03-01", amount: 1, unit: "DAYS" }],
    });
    render(<ApprovalTab {...policy} canEdit />);
    press("Add a person");
    press(/Peter Brown/);
    press("Save");
    const window = await screen.findByRole("dialog", { name: /Save changes to/ });
    expect(mockUpdate).not.toHaveBeenCalled();
    fireEvent.click(within(window).getByRole("checkbox", { name: /Lena Novak/ }));
    fireEvent.click(within(window).getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(mockSaveWhole).toHaveBeenCalledWith(
      expect.objectContaining({ id: "p1", version: 3, approveRequestIds: ["r1"], approval: expect.objectContaining({ approvalMode: "SEQUENTIAL" }) }),
    ));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("does not save with nobody to approve, and sends no approvers when it is approved by itself", async () => {
    render(<ApprovalTab {...policy} canEdit />);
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
    render(<ApprovalTab {...policy} canEdit />);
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

  it("keeps a rule being changed on Esc, and drops it at once on Cancel", () => {
    render(<ApprovalTab {...policy} canEdit />);
    press("Add a rule");
    fireEvent.change(screen.getByLabelText("Rule name"), { target: { value: "Sales" } });
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    press("Cancel");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("reads as text for somebody who may not change it", () => {
    mockSettings = settings({
      approvers: [manager, { id: "s2", approverType: TimeOffPolicyApproverType.SpecificUser, approverUserId: "u2", approvalOrder: 2 }],
      rules: [{
        id: "r1", name: "Sales", people: null, conditions: emptySegment(), approvalRequired: true, approvalMode: "SEQUENTIAL",
        requiredApprovalsCount: null, approvers: [manager],
      }],
    });
    render(<ApprovalTab {...policy} canEdit={false} />);
    expect(screen.getByText("One after another")).toBeInTheDocument();
    expect(screen.getByText("Peter Brown")).toBeInTheDocument();
    expect(screen.getByText("Sales")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
