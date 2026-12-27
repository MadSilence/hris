import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { TimeOffPolicyStatus } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { TimeOffPolicyAssignmentStatus } from "@/api/modules/timeOff/timeOffPolicyAssignments/dto/TimeOffPolicyAssignmentStatus";
import { timeOffPolicyDto } from "@/test/fixtures/timeOffPolicy";
import PolicyDetailContainer from "./PolicyDetailContainer";

let mockRights: string[] = [];
let mockPolicy: ReturnType<typeof timeOffPolicyDto>;
let mockDown: string | null = null;
let mockPlanned: unknown = null;
let mockLastChange: unknown = null;
const mockPush = jest.fn();
const mockRefetch = jest.fn();
const mockSave = jest.fn();
const mockPlan = jest.fn();
const mockActivate = jest.fn();
const mockTurnOff = jest.fn();
const mockDelete = jest.fn();
const mockDuplicate = jest.fn();
const mockRemovePlan = jest.fn();
const mockParts = jest.fn();
const mockRead = (name: string, data: unknown = {}) => ({
  data: name === mockDown ? undefined : data,
  isError: name === mockDown,
  error: name === mockDown ? new Error("down") : null,
  refetch: () => mockRefetch(name),
});

let mockLawChanges: object[] = [];
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: (_resource: string, action: string) => mockRights.includes(action) }));
jest.mock("@/components/modules/archive", () => ({ useRestoreAsking: () => ({ start: jest.fn(), dialog: null }) }));
jest.mock("@/components/modules/settings/shared/AssignmentRulesNotice", () => ({
  AssignmentRulesNotice: () => null,
  useAssignmentRulesImpact: () => ({ isLoading: false }),
}));
jest.mock("./PolicyPeopleTab", () => ({ PolicyPeopleTab: () => <p>people tab</p> }));
jest.mock("./approval/ApprovalTab", () => ({ ApprovalTab: ({ canEdit }: { canEdit: boolean }) => <p>{`approval ${canEdit}`}</p> }));
jest.mock("./approval/useApprovalWords", () => ({
  usePeopleById: () => ({ u1: { id: "u1", firstName: "Ulia", lastName: "Tee" } }),
}));
jest.mock("./PolicyHistoryDialog", () => ({ PolicyHistoryDialog: () => <p>history window</p> }));
jest.mock("../../actions/setPolicyPartsSetUpAction", () => ({ setPolicyPartsSetUpAction: (input: unknown) => mockParts(input) }));
jest.mock("../wizard", () => ({
  ...jest.requireActual<object>("../wizard/policyWizardTypes"),
  NO_CHOICES: { quotaChange: "NEXT_PERIOD", renewalChange: "PRORATED", approveRequestIds: [] },
  PolicyWizardModal: ({ mode, startStep, initialValues, planned, onSaveAction, onKeepBackAction }: {
    mode: string;
    startStep: string;
    initialValues: object;
    planned?: { startsOn: string };
    onSaveAction: (values: object, how: object) => Promise<void>;
    onKeepBackAction?: (values: object) => Promise<void>;
  }) => {
    const save = (how: object) => void onSaveAction(initialValues, { activate: false, done: ["changes"], choices: {}, startsOn: null, ...how });
    return (
      <div>
        <p>{`window ${mode} on ${startStep}, planned ${planned?.startsOn}`}</p>
        <button type="button" onClick={() => save({})}>save now</button>
        <button type="button" onClick={() => save({ startsOn: "2027-02-01" })}>save later</button>
        {onKeepBackAction ? <button type="button" onClick={() => void onKeepBackAction(initialValues)}>keep back</button> : null}
        <button type="button" onClick={() => save({ activate: true })}>save and turn on</button>
      </div>
    );
  },
}));
jest.mock("../../hooks/useTimeOffPolicy", () => ({ useTimeOffPolicy: () => mockRead("policy", mockPolicy) }));
jest.mock("../../hooks/useTimeOffPolicies", () => ({
  useTimeOffPolicies: () => ({ data: [] }),
  useInvalidateTimeOffPoliciesQuery: () => jest.fn(),
}));
jest.mock("../../hooks/useTimeOffPolicyLastChange", () => ({ useTimeOffPolicyLastChange: () => ({ data: mockLastChange }) }));
jest.mock("@/components/modules/settings/modules/time/timeOff/leaveLaw/hooks", () => ({
  useLeaveLawChanges: () => ({ data: mockLawChanges }),
}));
let mockBelow = { limit: 0, count: 0, shown: 0 };
jest.mock("../../hooks/useTimeOffPolicyBelowLimit", () => ({ useTimeOffPolicyBelowLimit: () => ({ data: mockBelow }) }));
jest.mock("../../hooks/useTurnOffTimeOffPolicy", () => ({ useTurnOffTimeOffPolicy: () => ({ isPending: false, mutateAsync: mockTurnOff }) }));
jest.mock("../../hooks/useTimeOffPolicyPlannedChange", () => ({
  useTimeOffPolicyPlannedChange: () => mockRead("planned", { planned: mockPlanned }),
  usePlanTimeOffPolicyChange: () => ({ isPending: false, mutateAsync: mockPlan }),
  useRemoveTimeOffPolicyPlannedChange: () => ({ isPending: false, mutateAsync: mockRemovePlan }),
}));
jest.mock("../../hooks/useSaveTimeOffPolicy", () => ({ useSaveTimeOffPolicy: () => ({ isPending: false, mutateAsync: mockSave }) }));
jest.mock("../../hooks/useActivateTimeOffPolicy", () => ({ useActivateTimeOffPolicy: () => ({ isPending: false, mutateAsync: mockActivate }) }));
jest.mock("../../hooks/useDeleteTimeOffPolicy", () => ({ useDeleteTimeOffPolicy: () => ({ isPending: false, mutateAsync: mockDelete }) }));
jest.mock("../../hooks/useDuplicateTimeOffPolicy", () => ({ useDuplicateTimeOffPolicy: () => ({ isPending: false, mutateAsync: mockDuplicate }) }));
jest.mock("../../hooks/useUnarchiveTimeOffPolicy", () => ({ useUnarchiveTimeOffPolicy: () => ({ isPending: false, mutateAsync: jest.fn() }) }));
jest.mock("../../hooks/useHoldPolicyArchive", () => ({ useHoldPolicyArchive: () => ({ isPending: false, errorMessage: null }) }));
jest.mock("../../hooks/useTimeOffPolicyArchiveImpact", () => ({
  useTimeOffPolicyArchiveImpact: () => ({ data: undefined, isLoading: false, error: null, refetch: jest.fn() }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffPolicyAssignments", () => ({
  useTimeOffPolicyAssignments: () => ({ data: [{ id: "a1", status: TimeOffPolicyAssignmentStatus.Active }] }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyRequestRules/hooks/useTimeOffPolicyRequestRules", () => ({
  useTimeOffPolicyRequestRules: () => mockRead("requestRules"),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyEditRules/hooks/useTimeOffPolicyEditRules", () => ({
  useTimeOffPolicyEditRules: () => mockRead("editRules"),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyEligibility/hooks/useTimeOffPolicyEligibility", () => ({
  useTimeOffPolicyEligibility: () => mockRead("eligibility"),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyAccrual/hooks/useTimeOffPolicyAccrual", () => ({
  useTimeOffPolicyAccrual: () => mockRead("accrual"),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyTenureRules/hooks/useTimeOffPolicyTenureRules", () => ({
  useTimeOffPolicyTenureRules: () => mockRead("tenureRules", []),
}));

const page = (tab?: string) => render(<PolicyDetailContainer leaveTypeId="t1" policyId="p1" tab={tab} />);
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const policy = (over: Partial<typeof mockPolicy>) => { mockPolicy = timeOffPolicyDto({ id: "p1", name: "Annual leave", ...over }); };

beforeEach(() => {
  jest.clearAllMocks();
  mockRights = ["VIEW", "EDIT", "MANAGE"];
  mockDown = null;
  mockPlanned = null;
  mockLastChange = null;
  mockLawChanges = [];
  for (const one of [mockSave, mockPlan, mockActivate, mockTurnOff, mockDelete, mockRemovePlan]) one.mockResolvedValue({});
  mockDuplicate.mockResolvedValue({ data: { id: "p2" } });
  mockParts.mockResolvedValue({ status: "SUCCESS" });
  policy({ status: TimeOffPolicyStatus.Active });
});

describe("PolicyDetailContainer — the rules", () => {
  it("counts the waiting requests that go below the limit, and leads to those the reader may open", () => {
    mockBelow = { limit: -5, count: 2, shown: 1 };
    const { unmount } = page();
    const balance = screen.getByRole("region", { name: "Balance" });
    expect(balance).toHaveTextContent("2 requests waiting for approval go below −5 days");
    expect(within(balance).getByRole("link", { name: "See request" })).toHaveAttribute("href", "/calendar?waitingOn=p1&belowLimit=1");
    unmount();

    mockBelow = { limit: -5, count: 1, shown: 0 };
    const unseen = page();
    expect(screen.getByText("1 request waiting for approval goes below −5 days")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "See request" })).toBeNull();
    unseen.unmount();

    mockBelow = { limit: 0, count: 0, shown: 0 };
    page();
    expect(screen.queryByText(/waiting for approval/)).toBeNull();
  });

  it("opens the window on the part whose row was pressed", async () => {
    page();
    expect(screen.getByRole("heading", { name: "Annual leave" })).toBeInTheDocument();
    expect(screen.getByText("On")).toBeInTheDocument();
    press("Change: Requests");
    expect(screen.getByText("window edit on requests, planned undefined")).toBeInTheDocument();
    press("save now");
    await waitFor(() => expect(mockSave).toHaveBeenCalledWith(expect.objectContaining({ id: "p1", approval: undefined })));
    expect(mockParts).not.toHaveBeenCalled();
  });

  it("lets nobody change a law's rules, only copy them, turn them on and set who approves", async () => {
    policy({ status: TimeOffPolicyStatus.Draft, lawCountry: "LT", partsSetUp: [] });
    const { unmount } = page();
    expect(screen.getByText("The law in Lithuania")).toBeInTheDocument();
    expect(screen.getByText(/This policy follows the law in Lithuania/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Change: / })).toBeNull();
    expect(screen.queryByRole("button", { name: "Continue setup" })).toBeNull();
    expect(screen.getByRole("button", { name: "Turn on" })).toBeInTheDocument();
    press("Make a copy to change");
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    unmount();
    page("approval");
    expect(screen.getByText("approval true")).toBeInTheDocument();
  });

  it("tells the last change of the law from the policy itself", () => {
    policy({ status: TimeOffPolicyStatus.Active, lawCountry: "LT" });
    mockLawChanges = [{
      policyId: "p1", leaveTypeId: "t1", policyName: "Annual leave", color: "rose", counting: "WORKING_DAYS", period: "YEAR", once: false,
      countryCode: "LT", lawFrom: "2027-01-01", changes: [{ part: "DAYS", field: "yearlyQuota", was: 20, now: 22 }],
      people: 1, peopleGiven: 1, daysGiven: 2, givenAlike: true,
    }];
    page();
    press("See what changed");
    expect(screen.getByText("1 person got 2 more days")).toBeInTheDocument();
    expect(screen.queryByText("history window")).toBeNull();
  });

  it("says at the top that only the first days are paid", () => {
    policy({ status: TimeOffPolicyStatus.Active, paid: true, paidFirstDays: 3 });
    page();
    expect(screen.getByText("First 3 days paid")).toBeInTheDocument();
  });

  it("says who changed it last, with the way to what changed for those who manage it", () => {
    mockLastChange = { at: "2026-12-18T10:00:00Z", byName: "Lena Novak" };
    const { unmount } = page();
    expect(screen.getByText(/Last changed on 18 Dec.* by Lena Novak/)).toBeInTheDocument();
    press("See what changed");
    expect(screen.getByText("history window")).toBeInTheDocument();
    unmount();
    mockRights = ["VIEW"];
    page();
    expect(screen.getByText(/Last changed on/)).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("shows only the message when a part did not load, and asks for that part again", () => {
    mockDown = "accrual";
    page();
    expect(screen.queryByRole("navigation", { name: "Policy" })).toBeNull();
    press(/try again/i);
    expect(mockRefetch).toHaveBeenCalledWith("accrual");
  });

  it("opens the tab of the address", () => {
    const { unmount } = page("approval");
    expect(screen.getByText("approval true")).toBeInTheDocument();
    unmount();
    page("people");
    expect(screen.getByText("people tab")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "People 1" })).toHaveAttribute("aria-current", "page");
  });
});

describe("PolicyDetailContainer — the days for holidays", () => {
  const law = { countryCode: "LU", months: 3, others: false };

  it("can be copied, not turned off or archived, and leaves its days to the calendars", () => {
    policy({ name: "Days in lieu", forHolidays: true, takeLaterTerm: "LAW", takeLaterLaw: law });
    page();
    expect(screen.getByText("Made by noddo for holidays that fall on a day off")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Balance" })).toHaveTextContent(
      "Each day can be used for 3 months, as Luxembourg’s law says. A day not used in time is gone.",
    );
    expect(screen.queryByRole("region", { name: "Time at work" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Change: Days" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Turn off" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Archive" })).toBeNull();
    expect(screen.getByRole("button", { name: "Duplicate" })).toBeInTheDocument();
    press("Change: Balance");
    expect(screen.getByText("window edit on balance, planned undefined")).toBeInTheDocument();
  });

  it("says so when a day never runs out", () => {
    policy({ name: "Days in lieu", forHolidays: true, takeLaterTerm: "NO_LIMIT" });
    page();
    expect(screen.getByRole("region", { name: "Balance" })).toHaveTextContent("Each day can be used at any time. Days never run out.");
    expect(screen.getByText("No limit")).toBeInTheDocument();
  });
});

describe("PolicyDetailContainer — a draft", () => {
  it("asks before it turns on, and keeps the refusal in the question", async () => {
    policy({ status: TimeOffPolicyStatus.Draft });
    mockActivate.mockRejectedValueOnce(new Error("Set the approvers first."));
    page();
    press("Turn on");
    const question = screen.getByRole("alertdialog", { name: /^Turn on Annual leave ?\?$/ });
    expect(question).toHaveTextContent("1 person gets it from today");
    fireEvent.click(within(question).getByRole("button", { name: "Turn on" }));
    expect(await within(question).findByText("Set the approvers first.")).toBeInTheDocument();
    fireEvent.click(within(question).getByRole("button", { name: "Turn on" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  });

  it("goes on with a setup left half-way, from the first part not reached", async () => {
    policy({ status: TimeOffPolicyStatus.Draft, partsSetUp: ["NAME", "DAYS", "BALANCE", "REQUESTS"] });
    page();
    expect(screen.getByText("4 of 6 steps set up.")).toBeInTheDocument();
    expect(screen.getByText(/picks up at Changes/)).toBeInTheDocument();
    expect(screen.getAllByText("Not set up yet")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "Turn on" })).toBeNull();
    press("Continue setup");
    expect(screen.getByText("window create on changes, planned undefined")).toBeInTheDocument();
    press("save and turn on");
    await waitFor(() => expect(mockActivate).toHaveBeenCalledWith({ id: "p1" }));
    expect(mockParts).toHaveBeenCalledWith({ id: "p1", parts: ["NAME", "DAYS", "BALANCE", "REQUESTS", "CHANGES"] });
  });

  it("deletes after asking and goes back to the list", async () => {
    policy({ status: TimeOffPolicyStatus.Draft });
    page();
    press("Delete draft");
    fireEvent.click(within(screen.getByRole("alertdialog", { name: /^Delete Annual leave ?\?$/ })).getByRole("button", { name: "Delete draft" }));
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/settings/time/leave-type?category=t1"));
  });
});

describe("PolicyDetailContainer — the header", () => {
  it("opens the copy it made", async () => {
    page();
    press("Duplicate");
    const window = screen.getByRole("dialog", { name: "Duplicate Annual leave" });
    expect(within(window).getByLabelText("Name")).toHaveValue("Annual leave copy");
    fireEvent.click(within(window).getByRole("button", { name: "Duplicate" }));
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/settings/time/leave-type/t1/policies/p2"));
  });

  it("only reads an archived policy, and says who archived it", () => {
    policy({ status: TimeOffPolicyStatus.Archived, archivedAt: "2026-12-22T10:00:00Z", archivedBy: "u1" });
    page();
    expect(screen.getByText(/Archived on 22 Dec 2026 by Ulia Tee\. Nobody can ask for it/)).toBeInTheDocument();
    expect(screen.getAllByRole("button").map((one) => one.textContent)).toEqual(["Unarchive"]);
  });

  it("says nothing about the day while the archive can still be undone", () => {
    policy({ status: TimeOffPolicyStatus.Archived, archivedAt: null });
    page();
    expect(screen.queryByText(/Archived on/)).toBeNull();
  });

  it.each([TimeOffPolicyStatus.Draft, TimeOffPolicyStatus.Active, TimeOffPolicyStatus.Off, TimeOffPolicyStatus.Archived])(
    "gives a reader nothing that writes on a %s one",
    (status) => {
      policy({ status });
      mockRights = ["VIEW", "EDIT"];
      page();
      expect(screen.queryByRole("button")).toBeNull();
    },
  );
});

describe("PolicyDetailContainer — turning off", () => {
  it("asks, saying who is touched and what stays, then turns it off", async () => {
    page();
    press("Turn off");
    const question = screen.getByRole("alertdialog", { name: /^Turn off Annual leave ?\?$/ });
    expect(question).toHaveTextContent("1 person can’t ask for new Annual leave and gets no new days while it’s off. Days they have and time off they asked for stay.");
    expect(mockTurnOff).not.toHaveBeenCalled();
    fireEvent.click(within(question).getByRole("button", { name: "Turn off" }));
    await waitFor(() => expect(mockTurnOff).toHaveBeenCalledWith("p1"));
  });

  it("offers one that is off to be turned on, its rules still open to change", async () => {
    policy({ status: TimeOffPolicyStatus.Off });
    page();
    expect(screen.getByText("Off")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Turn off" })).toBeNull();
    expect(screen.getByRole("button", { name: "Change: Requests" })).toBeInTheDocument();
    press("Turn on");
    fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Turn on" }));
    await waitFor(() => expect(mockActivate).toHaveBeenCalledWith({ id: "p1" }));
  });
});

describe("PolicyDetailContainer — changes kept back", () => {
  const live = { ...timeOffPolicyDto(), yearlyQuota: 20 };

  it("keeps an edit back without a day", async () => {
    page();
    press("Change: Days");
    press("keep back");
    await waitFor(() => expect(mockPlan).toHaveBeenCalledWith(expect.objectContaining({ id: "p1", startsOn: null })));
    expect(mockSave).not.toHaveBeenCalled();
  });

  it("marks what is not live, keeps the numbers people have, and saves it in place", async () => {
    policy({ status: TimeOffPolicyStatus.Active, yearlyQuota: 20 });
    mockPlanned = { startsOn: null, plannedByName: "Olga", change: { policy: { ...live, name: "Annual leave", yearlyQuota: 25 } } };
    page();
    const note = screen.getByRole("region", { name: "Changes not live yet" });
    expect(note).toHaveTextContent("1 change not live yet · Days. People still get the rules they have now.");
    expect(within(screen.getByRole("region", { name: "Days" })).getByText("Changed · not live yet")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Days" })).toHaveTextContent("25");
    expect(screen.getByText("20")).toBeInTheDocument();
    press("Review and save");
    expect(screen.getByText("window edit on days, planned undefined")).toBeInTheDocument();
    press("save now");
    await waitFor(() => expect(mockSave).toHaveBeenCalledWith(expect.objectContaining({ replacePlannedChange: true })));
  });

  it("discards them after asking, and shows a reader only what is live", async () => {
    policy({ status: TimeOffPolicyStatus.Active, yearlyQuota: 20 });
    mockPlanned = { startsOn: null, plannedByName: null, change: { policy: { ...live, name: "Annual leave", yearlyQuota: 25 } } };
    const { unmount } = page();
    press("Discard");
    fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Discard" }));
    await waitFor(() => expect(mockRemovePlan).toHaveBeenCalledWith("p1"));
    unmount();
    mockRights = ["VIEW"];
    page();
    expect(screen.queryByText(/not live yet/)).toBeNull();
    expect(screen.getByRole("region", { name: "Days" })).not.toHaveTextContent("25");
  });
});

describe("PolicyDetailContainer — a change planned for a later day", () => {
  const planned = { startsOn: "2027-01-01", plannedByName: "Olga Person", change: { policy: {} } };

  it("plans an edit saved for a later day", async () => {
    page();
    press("Change: Days");
    press("save later");
    await waitFor(() => expect(mockPlan).toHaveBeenCalledWith(expect.objectContaining({ id: "p1", startsOn: "2027-02-01" })));
    expect(mockSave).not.toHaveBeenCalled();
  });

  it("says what is planned, opens the window on it, and saving it now replaces it", async () => {
    mockPlanned = planned;
    page();
    expect(screen.getByText(/This policy changes on/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Change:/ })).toBeNull();
    press("Edit planned change");
    expect(screen.getByText("window edit on name, planned 2027-01-01")).toBeInTheDocument();
    press("save now");
    await waitFor(() => expect(mockSave).toHaveBeenCalledWith(expect.objectContaining({ replacePlannedChange: true })));
  });

  it("removes the plan after asking, and offers a reader neither", async () => {
    mockPlanned = planned;
    const { unmount } = page();
    press("Remove");
    expect(mockRemovePlan).not.toHaveBeenCalled();
    fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Remove" }));
    await waitFor(() => expect(mockRemovePlan).toHaveBeenCalledWith("p1"));
    unmount();
    mockRights = ["VIEW"];
    page();
    expect(screen.getByText(/This policy changes on/)).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
