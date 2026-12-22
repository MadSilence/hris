import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { showError } from "@/lib/errors/errorToast";
import { TimeOffPolicyStatus } from "@/api/modules/timeOff/timeOffPolicies/dto";
import PolicyDetailContainer from "./PolicyDetailContainer";

let mockActions: string[] = [];
let mockFailed: string | null = null;
let mockLoading: string | null = null;
let mockStatus = "DRAFT";
let mockPlanned: unknown = null;
const mockRemovePlan = jest.fn();
const mockPlan = jest.fn();
const mockSave = jest.fn();
const mockRefetch = jest.fn();
const mockActivate = jest.fn();
const mockSection = (name: string) => ({
  data: name === mockFailed || name === mockLoading ? undefined : {},
  isError: name === mockFailed,
  error: name === mockFailed ? new Error("down") : null,
  refetch: () => mockRefetch(name),
});

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@/lib/errors/errorToast", () => ({ showError: jest.fn() }));
jest.mock("@/components/auth/useAccess", () => ({
  useCanAccess: (resource: string, action: string) => resource === "PEOPLE.TIME_OFF_POLICIES" && mockActions.includes(action),
}));
jest.mock("@/components/layout/SettingsPageHeader/SettingsPageHeader", () => ({ __esModule: true, default: () => null }));
jest.mock("./PolicyOverview", () => ({ PolicyOverview: () => null }));
jest.mock("./PolicyAssignmentsTab", () => ({ PolicyAssignmentsTab: () => null }));
jest.mock("../modals/DeleteTimeOffPolicyModal", () => ({ DeleteTimeOffPolicyModal: () => null }));
jest.mock("../wizard", () => ({
  PolicyWizardModal: ({ isOpen, planned, onSubmitAction }: {
    isOpen: boolean;
    planned?: { startsOn: string };
    onSubmitAction: (values: object, activate: boolean, choices: object, startsOn: string | null) => void;
  }) =>
    isOpen ? (
      <div>
        <p>policy wizard</p>
        <p>{`planned for ${planned?.startsOn}`}</p>
        <button type="button" onClick={() => onSubmitAction({}, false, {}, null)}>save now</button>
        <button type="button" onClick={() => onSubmitAction({}, false, {}, "2027-02-01")}>save later</button>
      </div>
    ) : null,
  NO_CHOICES: { quotaChange: "NEXT_PERIOD", renewalChange: "PRORATED", recountRequestIds: [], approveRequestIds: [] },
  policyToWizardValues: () => ({}),
  plannedChangeToWizardValues: () => ({}),
  approvalStepChanged: () => false,
  ...Object.fromEntries(
    ["Accrual", "Approval", "Restrictions", "EditRules", "Eligibility", "RequestRules", "TenureRules", "UpdatePolicy"].map((s) => [
      `build${s}Request`,
      () => ({}),
    ]),
  ),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicy", () => ({
  useTimeOffPolicy: () => ({ data: { id: "p1", name: "Annual leave", status: mockStatus }, isLoading: false, error: null }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useActivateTimeOffPolicy", () => ({
  // As the real hook answers: `mutate` swallows a refusal, `mutateAsync` hands it on.
  useActivateTimeOffPolicy: () => ({
    isPending: false,
    mutate: (input: unknown) => { mockActivate(input).catch(() => {}); },
    mutateAsync: mockActivate,
  }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useSaveTimeOffPolicy", () => ({
  useSaveTimeOffPolicy: () => ({ isPending: false, mutateAsync: mockSave }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicyPlannedChange", () => ({
  useTimeOffPolicyPlannedChange: () => ({ data: { planned: mockPlanned }, isError: false }),
  usePlanTimeOffPolicyChange: () => ({ isPending: false, mutateAsync: mockPlan }),
  useRemoveTimeOffPolicyPlannedChange: () => ({ isPending: false, mutateAsync: mockRemovePlan }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useHoldPolicyArchive", () => ({
  useHoldPolicyArchive: () => ({ isPending: false, errorMessage: null }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicyArchiveImpact", () => ({
  useTimeOffPolicyArchiveImpact: () => ({ data: undefined, isLoading: false, error: null, refetch: jest.fn() }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useDeleteTimeOffPolicy", () => ({
  useDeleteTimeOffPolicy: () => ({ isPending: false }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicyEditImpact", () => ({
  useTimeOffPolicyEditImpact: () => ({ data: undefined }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/leaveTypes/hooks/useLeaveType", () => ({
  useLeaveType: () => ({ data: undefined }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyRequestRules/hooks/useTimeOffPolicyRequestRules", () => ({
  useTimeOffPolicyRequestRules: () => mockSection("requestRules"),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyEditRules/hooks/useTimeOffPolicyEditRules", () => ({
  useTimeOffPolicyEditRules: () => mockSection("editRules"),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyApprovalSettings/hooks/useTimeOffPolicyApprovalSettings", () => ({
  useTimeOffPolicyApprovalSettings: () => mockSection("approval"),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyEligibility/hooks/useTimeOffPolicyEligibility", () => ({
  useTimeOffPolicyEligibility: () => mockSection("eligibility"),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyRestrictions/hooks/useTimeOffPolicyRestrictions", () => ({
  useTimeOffPolicyRestrictions: () => mockSection("restrictions"),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyAccrual/hooks/useTimeOffPolicyAccrual", () => ({
  useTimeOffPolicyAccrual: () => mockSection("accrual"),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyTenureRules/hooks/useTimeOffPolicyTenureRules", () => ({
  useTimeOffPolicyTenureRules: () => mockSection("tenureRules"),
}));

const page = () => render(<PolicyDetailContainer leaveTypeId="t1" policyId="p1" />);

beforeEach(() => {
  mockActions = ["VIEW", "EDIT", "MANAGE"];
  mockFailed = null;
  mockLoading = null;
  mockStatus = TimeOffPolicyStatus.Draft;
  mockPlanned = null;
  mockPlan.mockReset().mockResolvedValue(undefined);
  mockSave.mockReset().mockResolvedValue(undefined);
  mockRemovePlan.mockReset().mockResolvedValue(undefined);
});

describe("PolicyDetailContainer — a change planned for a later day", () => {
  const planned = { startsOn: "2027-01-01", plannedByName: "Olga Person", change: { policy: {} } };
  beforeEach(() => { mockStatus = TimeOffPolicyStatus.Active; });

  it("plans an edit saved for a later day", async () => {
    page();
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.click(screen.getByText("save later"));
    await waitFor(() => expect(mockPlan).toHaveBeenCalledWith(expect.objectContaining({ id: "p1", startsOn: "2027-02-01" })));
    expect(mockSave).not.toHaveBeenCalled();
  });

  it("says what is planned, opens the editor on it, and saving it now replaces it", async () => {
    mockPlanned = planned;
    page();
    expect(screen.getByText(/This policy changes on/)).toBeInTheDocument();
    expect(screen.getByText(/Planned by Olga Person/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Edit planned change" }));
    expect(screen.getByText("planned for 2027-01-01")).toBeInTheDocument();
    fireEvent.click(screen.getByText("save now"));
    await waitFor(() => expect(mockSave).toHaveBeenCalledWith(expect.objectContaining({ replacePlannedChange: true })));
  });

  it("removes the plan after asking, and offers a reader neither", async () => {
    mockPlanned = planned;
    const { unmount } = page();
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(mockRemovePlan).not.toHaveBeenCalled();
    fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Remove" }));
    await waitFor(() => expect(mockRemovePlan).toHaveBeenCalledWith("p1"));
    unmount();

    mockActions = ["VIEW"];
    page();
    expect(screen.getByText(/This policy changes on/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Edit planned change" })).toBeNull();
  });
});

describe("PolicyDetailContainer", () => {
  it.each([TimeOffPolicyStatus.Draft, TimeOffPolicyStatus.Active])(
    "shows a reader who does not manage policies no write on a %s one",
    (status) => {
      mockStatus = status;
      mockActions = ["VIEW", "EDIT"];
      page();
      for (const name of ["Activate", "Archive", "Delete", "Edit"]) {
        expect(screen.queryByRole("button", { name })).toBeNull();
      }
    },
  );

  it("says why Activate was refused", async () => {
    const refusal = new Error("Set the approvers first.");
    mockActivate.mockRejectedValue(refusal);
    page();
    fireEvent.click(screen.getByRole("button", { name: "Activate" }));
    await waitFor(() => expect(showError).toHaveBeenCalledWith(refusal));
  });

  it("opens the editor when every section is here", () => {
    page();
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.getByText("policy wizard")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("says on Edit that a section did not load, and asks for that one again", () => {
    mockFailed = "accrual";
    page();
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.getByRole("dialog", { name: "Edit policy" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(mockRefetch.mock.calls).toEqual([["accrual"]]);
  });

  it("answers Edit at once while a section is still loading", () => {
    mockLoading = "accrual";
    page();
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.getByRole("dialog", { name: "Edit policy" })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
