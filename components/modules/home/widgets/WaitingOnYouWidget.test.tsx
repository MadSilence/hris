import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { partialMock } from "@/test/types";
import type { TimeOffDecisionContext, TimeOffRequest } from "@/models/timeOff";
import type { Task } from "@/models/lifecycle";
import type { AskedDetail, ProfileChangeCard } from "@/models/profileChanges";
import { WaitingOnYouWidget } from "./WaitingOnYouWidget";

const request = partialMock<TimeOffRequest>({
  id: "r1", userId: "lena", policyId: "p1", status: "PENDING" as TimeOffRequest["status"], requestedAmount: 5, version: 7,
  startDate: "2099-06-01", endDate: "2099-06-05", createdAt: "2026-12-20T10:00:00Z",
});
let mockContext: TimeOffDecisionContext;
const mockApprove = jest.fn();
let mockRequests: TimeOffRequest[] = [request];
let mockTasks: Task[] = [];
let mockProfileChanges: ProfileChangeCard[] = [];
let mockProfileFields: AskedDetail[] = [];
const mockSkipProfile = jest.fn();
const mockSaveSettings = jest.fn();
let mockWeek: { data: undefined; isError: boolean; refetch: jest.Mock } = { data: undefined, isError: false, refetch: jest.fn() };

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@tanstack/react-query", () => ({
  ...jest.requireActual("@tanstack/react-query"),
  useQueryClient: () => ({ invalidateQueries: jest.fn() }),
}));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => false }));
jest.mock("@/components/hooks/useCompanyToday", () => ({ useCompanyToday: () => "2026-12-26" }));
jest.mock("@/components/modules/firstRun/hooks", () => ({ useUserSettings: () => ({ data: {} }) }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "me" }) }));
jest.mock("@/components/modules/home/hooks", () => ({
  useAutomationsWeek: () => mockWeek,
  useSaveHomeSettings: () => ({ mutate: mockSaveSettings }),
}));
jest.mock("@/components/modules/notifications/hooks/useWaitingOnMe", () => ({
  useWaitingOnMe: () => ({ data: { requests: mockRequests, tasks: mockTasks, profileChanges: mockProfileChanges, profileFields: mockProfileFields }, isLoading: false, error: null }),
}));
jest.mock("@/components/modules/timeOff/lib/requestQuery", () => ({ useLeaveRequestContext: () => ({ data: mockContext }) }));
jest.mock("@/components/modules/timeOff/lib/useLeaveRequestHref", () => ({ useLeaveRequestHref: () => (id: string) => `/leave/${id}` }));
jest.mock("@/components/modules/timeOff/lib/useInvalidateLeave", () => ({ useInvalidateLeave: () => jest.fn() }));
jest.mock("@/components/modules/timeOff/lib/useApproveLeave", () => ({ useApproveLeave: () => mockApprove }));
jest.mock("@/components/modules/timeOff/DeclineLeaveDialog", () => ({ DeclineLeaveDialog: () => null }));
const mockApproveChange = jest.fn();
jest.mock("@/components/modules/profileChanges", () => ({
  useFieldNames: jest.requireActual("@/components/modules/profileChanges/hooks/useFieldNames").useFieldNames,
  DeclineChangeDialog: () => <p>why</p>,
  useAnswerProfileChanges: () => ({ busy: false, approve: mockApproveChange, takeBack: jest.fn() }),
}));
jest.mock("@/components/modules/firstRun/actions", () => ({ skipFinishProfileAction: () => mockSkipProfile() }));
jest.mock("@/components/modules/organization/modules/profile/components/DetailsRequest", () => ({
  FinishProfileWindow: ({ fields }: { fields: AskedDetail[] }) => <p role="dialog">{fields.map((f) => f.label).join("|")}</p>,
}));
jest.mock("@/components/modules/automations/runs", () => ({ useRunWords: () => ({}) }));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies", () => ({
  useTimeOffPolicies: () => ({ data: [{ id: "p1", name: "Annual leave" }] }),
}));
jest.mock("./MyTasksWidget", () => ({ TICKABLE_KINDS: new Set(), useTickTask: () => jest.fn() }));
jest.mock("@/components/ui/PersonName", () => ({ PersonName: ({ children }: { children?: ReactNode }) => <>{children}</> }));

const context = (over: Partial<TimeOffDecisionContext>) =>
  partialMock<TimeOffDecisionContext>({
    request, requesterName: "Lena Novak", requesterGivenName: "Lena", peersAway: [], workingDays: true,
    balance: partialMock<NonNullable<TimeOffDecisionContext["balance"]>>({ currentBalance: 3, pendingBalance: 5, availableBalance: -2 }),
    brokenRules: [], shortBalance: false, ...over,
  });

describe("WaitingOnYouWidget — details of a profile", () => {
  beforeEach(() => {
    mockRequests = [];
  });
  afterEach(() => {
    mockTasks = [];
    mockProfileChanges = [];
  });

  it("names a bank account by its ending, and approves the whole save at once", async () => {
    mockApproveChange.mockResolvedValue(true);
    mockProfileChanges = [{
      id: "c1", person: { id: "u1", name: "Peter Clark" }, firstName: "Peter", askedAt: "2026-12-26T08:00:00Z", what: "bank details", bank: true,
      fields: [
        { id: "c1", label: "IBAN", systemKey: "IBAN", type: "TEXT", value: null, ending: "4417", empties: false },
        { id: "c2", label: "Account holder", systemKey: "ACCOUNT_HOLDER", type: "TEXT", value: "Peter Clark", ending: null, empties: false },
      ],
    }];
    render(<WaitingOnYouWidget size="L" />);
    expect(screen.getByText("wants to change bank details")).toBeInTheDocument();
    expect(screen.getByText("New bank account")).toBeInTheDocument();
    expect(screen.getByText("IBAN ending 4417, Account holder Peter Clark")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    await waitFor(() => expect(mockApproveChange).toHaveBeenCalledWith("u1", ["c1", "c2"]));
  });

  it("leads from a request for details to the window that holds them", () => {
    mockTasks = [partialMock<Task>({
      id: "t1", kind: "FILL_FIELDS", source: "DETAILS", status: "OPEN", title: "Fill in your details", dueDate: "2027-01-08", createdAt: "2026-12-26T08:00:00Z",
      processId: null, description: "Before Friday", subject: { id: "me", name: "Me" }, requestedBy: { id: "u2", name: "Lena Novak" },
    })];
    render(<WaitingOnYouWidget size="L" />);
    expect(screen.getByText("from Lena Novak")).toBeInTheDocument();
    expect(screen.getByText("Before Friday")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Fill in" })).toHaveAttribute("href", "/organization/people/me/personal?fill=1");
  });
});

describe("WaitingOnYouWidget — a form", () => {
  const form = (over: Partial<Task>) =>
    partialMock<Task>({
      id: "t1", kind: "QUESTIONNAIRE", formRecipientId: "fr1", status: "OPEN", title: "How was your first week?", dueDate: "2026-12-30", createdAt: "2026-12-26T08:00:00Z",
      processId: null, subject: { id: "me", name: "Me" }, ...over,
    });
  beforeEach(() => {
    mockRequests = [];
  });
  afterEach(() => {
    mockTasks = [];
  });

  it("answered half-way says how far, and goes on from there", () => {
    mockTasks = [form({ formAnsweredCount: 2, formQuestionCount: 5 })];
    render(<WaitingOnYouWidget size="L" />);
    expect(screen.getByText("2 of 5 answered")).toBeInTheDocument();
    expect(screen.getByText(/^Your answers are kept\. Due /)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Continue" })).toBeInTheDocument();
  });

  it("not begun yet is only opened", () => {
    mockTasks = [form({ formAnsweredCount: 0, formQuestionCount: 5 })];
    render(<WaitingOnYouWidget size="L" />);
    expect(screen.queryByText(/answered/)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open" })).toBeInTheDocument();
  });
});

describe("WaitingOnYouWidget — finish your profile", () => {
  const missing = (label: string, sectionKey = "PERSONAL") =>
    ({ field: label, label, sectionLabel: "Personal", sectionKey, filled: false, asks: false });
  beforeEach(() => {
    mockRequests = [];
    mockSkipProfile.mockReset();
    mockSaveSettings.mockReset();
  });
  afterEach(() => {
    mockProfileFields = [];
  });

  it("names what is missing in one sentence, and opens the window over Home", () => {
    mockProfileFields = [missing("Date of birth"), missing("Mobile phone"), missing("Personal email"), missing("Home address"), missing("Emergency contacts", "EMERGENCY")];
    render(<WaitingOnYouWidget size="L" />);
    expect(screen.getByText("From noddo")).toBeInTheDocument();
    expect(screen.getByText("5 fields left")).toBeInTheDocument();
    expect(screen.getByText("Date of birth, mobile phone, personal email, home address and emergency contact")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Fill in" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("Personal email|Home address|Emergency contact");
  });

  it("counts one field as one, and Skip puts even a lone card away on the server", async () => {
    mockSkipProfile.mockResolvedValue({ status: "SUCCESS" });
    mockProfileFields = [missing("Home address")];
    render(<WaitingOnYouWidget size="L" />);
    expect(screen.getByText("1 field left")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Skip" }));
    await waitFor(() => expect(screen.queryByText("1 field left")).not.toBeInTheDocument());
    expect(mockSkipProfile).toHaveBeenCalledTimes(1);
    expect(mockSaveSettings).not.toHaveBeenCalled();
  });

  it("brings the card back when the skip is refused", async () => {
    mockSkipProfile.mockResolvedValue({ status: "ERROR", errorMessage: "No" });
    mockProfileFields = [missing("Home address")];
    render(<WaitingOnYouWidget size="L" />);
    fireEvent.click(screen.getByRole("button", { name: "Skip" }));
    await waitFor(() => expect(mockSkipProfile).toHaveBeenCalled());
    expect(await screen.findByText("1 field left")).toBeInTheDocument();
  });
});

describe("WaitingOnYouWidget — nothing in the deck", () => {
  beforeEach(() => {
    mockRequests = [];
  });
  afterEach(() => {
    mockRequests = [request];
    mockWeek = { data: undefined, isError: false, refetch: jest.fn() };
  });

  it("says all is caught up when everything was read", () => {
    render(<WaitingOnYouWidget size="L" />);
    expect(screen.getByText("Nothing waits for your answer.")).toBeInTheDocument();
  });

  it("says the failed runs could not be read, and reads them again", () => {
    mockWeek = { data: undefined, isError: true, refetch: jest.fn() };
    render(<WaitingOnYouWidget size="L" />);
    expect(screen.getByText("We couldn’t load agents and flows")).toBeInTheDocument();
    expect(screen.queryByText("Nothing waits for your answer.")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(mockWeek.refetch).toHaveBeenCalled();
  });
});

describe("WaitingOnYouWidget — leave against the policy", () => {
  beforeEach(() => mockApprove.mockReset().mockResolvedValue(true));

  it("says which rule in place of the facts, and approves anyway", async () => {
    mockContext = context({
      shortBalance: true,
      brokenRules: [
        { rule: "BALANCE", limit: 0, actual: 5, available: 3, unit: "DAYS" },
        { rule: "NOTICE", limit: 14, actual: 4, unit: "DAYS" },
      ],
    });
    render(<WaitingOnYouWidget size="L" />);
    expect(screen.getByText(/2 days more than Lena has, and 1 more rule/)).toBeInTheDocument();
    expect(screen.queryByText("5 working days")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Approve anyway" }));
    await waitFor(() => expect(mockApprove).toHaveBeenCalledWith(
      { requestId: "r1", version: 7, acceptShortBalance: true, acceptRuleBreaks: true }, expect.anything(),
    ));
  });

  it("keeps the facts and plain Approve where the policy lets the balance go below zero", async () => {
    mockContext = context({});
    render(<WaitingOnYouWidget size="L" />);
    expect(screen.getByText("5 working days")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    await waitFor(() => expect(mockApprove).toHaveBeenCalledWith(
      expect.objectContaining({ acceptShortBalance: false, acceptRuleBreaks: false }), expect.anything(),
    ));
  });
});
