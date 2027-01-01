import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";

import type { TimeOffDecisionContext } from "@/models/timeOff";
import type { TimeOffApprovalStepDTO } from "@/api/modules/timeOff/timeOffRequests/dto";
import { partialMock } from "@/test/types";
import { LeaveRequestDialog } from "./LeaveRequestDialog";
import { onDay } from "@/test/onDay";

onDay("2026-12-07");

let mockContext: TimeOffDecisionContext;
const mockHold = jest.fn();
const mockCancel = jest.fn();
const mockDecideCancellation = jest.fn();
let mockMe = "me";
let mockBalances: { data?: unknown[]; error?: Error | null; refetch?: jest.Mock } = { data: [] };
let mockPeople: Record<string, { firstName: string; lastName: string; preferredName?: string }> = {};

jest.mock("@/components/hooks/useCompanyToday", () => ({
  useCompanyToday: () => jest.requireActual("@/lib/date").dateToISO(new Date()),
}));
jest.mock("@/components/modules/timeOff/lib/requestQuery", () => ({
  timeOffDecisionQueryKey: (id: string) => ["TIME_OFF_DECISION_CONTEXT", id],
  useLeaveRequestContext: () => ({ isLoading: false, error: null, data: mockContext, refetch: jest.fn() }),
}));
jest.mock("@tanstack/react-query", () => ({
  ...jest.requireActual("@tanstack/react-query"),
  useQueryClient: () => ({ invalidateQueries: jest.fn(), fetchQuery: jest.fn().mockResolvedValue(null) }),
}));
jest.mock("@/components/modules/timeOff/data/useTimeOffPolicies", () => ({
  useTimeOffPolicies: () => ({ data: [{ id: "p1", name: "Annual leave", color: "blue", unlimitedQuota: false }] }),
}));
jest.mock("@/components/modules/timeOff/balances/hooks/useEmployeeTimeOffBalancesByUser", () => ({
  useEmployeeTimeOffBalancesByUser: () => mockBalances,
}));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ userId: mockMe, user: { firstName: "Lena", lastName: "Novak", avatarUrl: null } }),
}));
jest.mock("@/components/modules/timeOff/requests/hooks/useRejectAnyway", () => ({ useRejectAnyway: () => ({ mutateAsync: jest.fn(), isPending: false }) }));
jest.mock("@/components/hooks/useUser/useUser", () => ({ useUser: (id: string) => ({ data: mockPeople[id] }) }));
jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => ({
  useCompanyData: () => ({ company: undefined }),
}));
jest.mock("@/components/modules/publicHolidays/data", () => ({ useUserPublicHolidays: () => ({ data: [] }) }));
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: (args: unknown) => mockHold(args) }));
jest.mock("@/components/modules/timeOff/lib/useInvalidateLeave", () => ({ useInvalidateLeave: () => jest.fn() }));
jest.mock("@/components/modules/timeOff/requests/hooks/useCancelTimeOffRequest", () => ({
  useCancelTimeOffRequest: () => ({ mutateAsync: mockCancel, isPending: false }),
}));
jest.mock("@/components/modules/timeOff/requests/hooks/useDecideCancellation", () => ({
  useDecideCancellation: () => ({ mutateAsync: mockDecideCancellation, isPending: false }),
}));
jest.mock("@/lib/queryKeys/notifications", () => ({ ...jest.requireActual<object>("@/lib/queryKeys/notifications"), useInvalidateNotifications: () => jest.fn() }));
jest.mock("@/components/modules/timeOff/LeaveMonthGrid", () => ({ LeaveDays: () => null }));
jest.mock("@/components/modules/timeOff/DeclineLeaveDialog", () => ({
  DeclineLeaveDialog: ({ target }: { target: { firstName?: string; startPart?: string | null; endPart?: string | null } | null }) =>
    target ? <div data-test="decline">{`decline ${target.firstName} ${target.startPart ?? "-"} ${target.endPart ?? "-"}`}</div> : null,
}));
jest.mock("@/components/modules/timeOff/CancelLeaveRequestDialog", () => ({
  CancelLeaveRequestDialog: ({ request, kind }: { request: unknown; kind: string }) => (request ? <div data-test="cancel-confirm">{kind}</div> : null),
}));
jest.mock("@/components/modules/timeOff/RequestTimeOffModal", () => ({
  RequestTimeOffModal: () => <div data-test="edit-dates" />,
}));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));

const step = (over: Partial<TimeOffApprovalStepDTO>): TimeOffApprovalStepDTO => ({
  approvalOrder: 1,
  approverType: "SPECIFIC_USER",
  askedUserId: null,
  askedUserName: null,
  askedRoleName: null,
  askedReason: "RESOLVED",
  reassignedToUserId: null,
  reassignedToName: null,
  signed: false,
  decidedBy: null,
  decidedByName: null,
  via: null,
  onBehalfOfUserId: null,
  onBehalfOfName: null,
  decidedAt: null,
  ...over,
});

const context = (over: Partial<TimeOffDecisionContext> & { status?: string } = {}): TimeOffDecisionContext => {
  const { status = "PENDING", ...rest } = over;
  return partialMock<TimeOffDecisionContext>({
    request: partialMock<TimeOffDecisionContext["request"]>({
      id: "r1",
      userId: "ruta",
      policyId: "p1",
      status: status as TimeOffDecisionContext["request"]["status"],
      startDate: "2026-11-30",
      endDate: "2026-12-04",
      backOn: "2026-12-08",
      requestedAmount: 5,
      reason: "Christmas shopping trip to Vienna",
      createdAt: "2026-11-19T10:00:00",
      approvedAt: status === "PENDING" ? null : "2026-11-20T10:42:00Z",
      countingMode: "WORKING_DAYS" as TimeOffDecisionContext["request"]["countingMode"],
      cancellationReason: null,
      rejectionReason: null,
    }),
    requesterName: "Rūta Jankauskienė",
    balance: partialMock<NonNullable<TimeOffDecisionContext["balance"]>>({ currentBalance: 18, pendingBalance: 5, availableBalance: 13 }),
    awaitingYou: false,
    canDecideAnyway: false,
    steps: [],
    workingDays: true,
    chain: null,
    canEdit: false,
    cancel: null,
    canWithdrawCancellation: false,
    canAnswerCancellation: false,
    ...rest,
  });
};

beforeEach(() => {
  mockMe = "me";
  mockBalances = { data: [] };
  mockPeople = { ruta: { firstName: "Rūta", lastName: "Jankauskienė" } };
  mockHold.mockReset().mockResolvedValue(true);
  mockCancel.mockReset().mockResolvedValue({});
  mockDecideCancellation.mockReset().mockResolvedValue({});
});

const open = () => render(<LeaveRequestDialog requestId="r1" onClose={jest.fn()} />);

describe("LeaveRequestDialog — the request in full", () => {
  it("names the day back that the server worked out, holidays skipped", () => {
    mockContext = context();
    open();
    expect(screen.getByText(/^Back Tue, 8 Dec/)).toBeInTheDocument();
  });

  it("gives the requester's waiting request Cancel request and Edit dates, and says whom it waits for by name", () => {
    mockMe = "ruta";
    mockContext = context({ canEdit: true, cancel: "AT_ONCE",
      chain: { mode: "SEQUENTIAL", ordered: true, total: 3, required: 3, approved: 1, approvedByNames: [] },
      steps: [
        step({ approvalOrder: 1, askedUserName: "Meryem Alaoui", signed: true, decidedByName: "Meryem Alaoui", state: "DONE" }),
        step({ approvalOrder: 2, askedUserName: "Anna Smith", state: "NOW" }),
        step({ approvalOrder: 3, askedUserName: "Peter Brown", state: "NOT_YET" }),
      ],
    });
    open();
    expect(screen.getByText("Meryem Alaoui").parentElement).toHaveTextContent("Approved");
    expect(screen.getByText("Anna Smith").parentElement).toHaveTextContent("Waiting");
    expect(screen.getByText("Peter Brown").parentElement).toHaveTextContent("Next");
    expect(screen.getByText("−5 working days")).toBeInTheDocument();
    expect(screen.getByText("13")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Edit dates" }));
    expect(screen.getByTestId("edit-dates")).toBeInTheDocument();
  });

  it("cancels the requester's own waiting request at once, with no question", () => {
    mockMe = "ruta";
    mockContext = context({ canEdit: true, cancel: "AT_ONCE" });
    open();
    fireEvent.click(screen.getByRole("button", { name: "Cancel request" }));
    expect(mockHold).toHaveBeenCalledWith(expect.objectContaining({ kind: "TIME_OFF_REQUEST_CANCEL", targetId: "r1", message: "Request canceled" }));
    expect(screen.queryByTestId("cancel-confirm")).not.toBeInTheDocument();
  });

  it("asks before canceling somebody else's waiting request", () => {
    mockMe = "admin";
    mockContext = context({ canEdit: true, cancel: "AT_ONCE" });
    open();
    fireEvent.click(screen.getByRole("button", { name: "Cancel request" }));
    expect(screen.getByTestId("cancel-confirm")).toBeInTheDocument();
  });

  it("names everybody asked at once when the steps go in any order", () => {
    mockMe = "ruta";
    mockContext = context({
      chain: { mode: "ALL", ordered: false, total: 2, required: 2, approved: 0, approvedByNames: [] },
      steps: [
        step({ approvalOrder: 1, askedUserName: "Anna Smith", state: "NOW" }),
        step({ approvalOrder: 2, askedUserName: "Tom Bell", reassignedToName: "Peter Brown", state: "NOW" }),
      ],
    });
    open();
    expect(screen.getByText("Anna Smith").parentElement).toHaveTextContent("Waiting");
    expect(screen.getByText("Peter Brown").parentElement).toHaveTextContent("Waiting");
  });

  it("marks a request nobody answered by its first day Overdue for those who answer, not for its owner", () => {
    mockContext = context({ awaitingYou: true });
    mockContext.request.startDate = "2020-03-02";
    mockContext.request.endDate = "2020-03-04";
    const { unmount } = open();
    expect(screen.getByText("Overdue")).toBeInTheDocument();
    unmount();

    mockMe = "ruta";
    open();
    expect(screen.queryByText("Overdue")).not.toBeInTheDocument();
    expect(screen.getByText("Pending")).toBeInTheDocument();
  });

  it("opens Edit dates at once while the balances load", () => {
    mockMe = "ruta";
    mockContext = context({ canEdit: true });
    mockBalances = { data: undefined, error: null };
    open();
    fireEvent.click(screen.getByRole("button", { name: "Edit dates" }));
    expect(screen.getByRole("dialog", { name: "Edit dates" })).toBeInTheDocument();
  });

  it("says in Edit dates that the balances failed, and asks again", () => {
    mockMe = "ruta";
    mockContext = context({ canEdit: true });
    const refetch = jest.fn();
    mockBalances = { data: undefined, error: new Error("down"), refetch };
    open();
    fireEvent.click(screen.getByRole("button", { name: "Edit dates" }));
    fireEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(refetch).toHaveBeenCalled();
  });

  it("calls people what they go by, not the first word of their name", () => {
    mockPeople = {
      ruta: { firstName: "Ana María", lastName: "López" },
      boss: { firstName: "Jean Luc", lastName: "Petit" },
    };
    mockContext = context({
      requesterName: "Ana María López",
      canDecideAnyway: true,
      balance: partialMock<NonNullable<TimeOffDecisionContext["balance"]>>({ currentBalance: 3, pendingBalance: 5, availableBalance: -2 }),
      steps: [step({ askedUserId: "boss", askedUserName: "Jean Luc Petit", state: "NOW" })],
      shortBalance: true,
      brokenRules: [{ rule: "BALANCE", limit: 0, actual: 5, unit: "DAYS", available: 3 }],
    });
    open();
    expect(screen.getByText("Ana María has 3 days left")).toBeInTheDocument();
    expect(screen.getByText(/^Jean Luc hasn’t answered yet/)).toBeInTheDocument();
  });

  it("offers Ask to cancel on the requester's approved leave ahead, and names every approver", async () => {
    mockMe = "ruta";
    mockContext = context({
      status: "APPROVED",
      request: { ...context().request, status: "APPROVED" as never, startDate: "2099-11-30", endDate: "2099-12-04", approvedAt: "2026-11-20T10:42:00Z" },
      chain: { mode: "SEQUENTIAL", ordered: true, total: 2, required: 2, approved: 2, approvedByNames: ["Meryem Alaoui", "Tomas Petrauskas"] },
      cancel: "ASK",
    });
    open();
    expect(screen.getByText("Approved by Meryem Alaoui, Tomas Petrauskas")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ask to cancel" }));
    await waitFor(() => expect(mockCancel).toHaveBeenCalledWith({ requestId: "r1", userId: "ruta", cancellationReason: null }));
  });

  it("offers during the leave what the server allows, and nothing it does not", () => {
    mockMe = "ruta";
    mockContext = context({ status: "APPROVED", cancel: "ASK" });
    mockContext.request.startDate = "2020-03-02";
    mockContext.request.endDate = "2099-03-04";
    const { unmount } = open();
    expect(screen.getByRole("button", { name: "Ask to cancel" })).toBeInTheDocument();
    unmount();

    mockContext = context();
    open();
    expect(screen.queryByRole("button", { name: "Edit dates" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Cancel request" })).toBeNull();
  });

  it("lets the requester take their ask to cancel back", async () => {
    mockMe = "ruta";
    mockContext = context({ status: "CANCELLATION_PENDING", canWithdrawCancellation: true });
    open();
    fireEvent.click(screen.getByRole("button", { name: "Keep this time off" }));
    await waitFor(() =>
      expect(mockDecideCancellation).toHaveBeenCalledWith({ requestId: "r1", userId: "ruta", decision: "WITHDRAW" }));
  });

  it("stays open with the server's words when an approval is refused", async () => {
    mockHold.mockImplementation(async ({ onRefused }) => {
      onRefused({ errorMessage: "This request has changed." });
      return false;
    });
    mockContext = context({ awaitingYou: true });
    open();
    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    expect(await screen.findByText("This request has changed.")).toBeInTheDocument();
  });

  it("says Cancel time off when the policy lets the requester cancel approved leave without asking", async () => {
    mockMe = "ruta";
    mockContext = context({
      status: "APPROVED",
      request: { ...context().request, status: "APPROVED" as never, startDate: "2099-11-30", endDate: "2099-12-04" },
      cancel: "AT_ONCE",
    });
    open();
    expect(screen.queryByRole("button", { name: "Ask to cancel" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel time off" }));
    await waitFor(() => expect(mockCancel).toHaveBeenCalledWith({ requestId: "r1", userId: "ruta", cancellationReason: null }));
  });

  it("hands the halves of the first and last day to the decline window", () => {
    mockContext = context({
      awaitingYou: true,
      request: { ...context().request, startPart: "SECOND_HALF" as never, endPart: "FIRST_HALF" as never },
    });
    open();
    fireEvent.click(screen.getByRole("button", { name: "Decline" }));
    expect(screen.getByTestId("decline")).toHaveTextContent("decline Rūta SECOND_HALF FIRST_HALF");
  });

  it("keeps the minus when other waiting requests already took the balance below zero", () => {
    mockContext = context({
      awaitingYou: true,
      balance: partialMock<NonNullable<TimeOffDecisionContext["balance"]>>({ currentBalance: 0, pendingBalance: 7, availableBalance: -7 }),
      shortBalance: true,
      brokenRules: [{ rule: "BALANCE", limit: 0, actual: 5, unit: "DAYS", available: -2 }],
    });
    open();
    expect(screen.getByText("Rūta has −2 days left")).toBeInTheDocument();
  });

  it("says on top what goes against the policy, keeps the balance grey, and approves anyway", () => {
    mockContext = context({
      awaitingYou: true,
      balance: partialMock<NonNullable<TimeOffDecisionContext["balance"]>>({ currentBalance: 3, pendingBalance: 5, availableBalance: -2 }),
      shortBalance: true,
      policyName: "Annual leave",
      brokenRules: [{ rule: "BALANCE", limit: 0, actual: 5, unit: "DAYS", available: 3 }],
    });
    open();
    expect(screen.getByText("Outside the policy")).toBeInTheDocument();
    expect(screen.getByText("Rūta has 3 days left. This request needs 5, and Annual leave can’t go below zero")).toBeInTheDocument();
    // The red block stands where the quiet one would.
    expect(screen.queryByText("Waiting for you")).not.toBeInTheDocument();
    expect(document.querySelector("[data-broken]")).toBeNull();
    expect(screen.getByText("Rūta has 3 days left")).toBeInTheDocument();
    expect(screen.getByText("−2")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Decline" }));
    expect(screen.getByTestId("decline")).toHaveTextContent("decline Rūta");
    fireEvent.click(screen.getByRole("button", { name: "Approve anyway" }));
    expect(mockHold).toHaveBeenCalledWith(expect.objectContaining({
      kind: "TIME_OFF_APPROVE", targetId: "r1", payload: expect.objectContaining({ acceptShortBalance: true, acceptRuleBreaks: true }),
    }));
  });

  it("says every other broken rule the same way, and accepts no short balance nobody saw", () => {
    mockContext = context({
      awaitingYou: true,
      policyName: "Annual leave",
      brokenRules: [
        { rule: "NOTICE", limit: 14, actual: 4, unit: "DAYS" },
        { rule: "LONGEST", limit: 3, actual: 5, unit: "DAYS" },
      ],
    });
    open();
    expect(screen.getByText("Asked 4 days ahead. Annual leave asks for at least 14")).toBeInTheDocument();
    expect(screen.getByText("5 days in a row. Annual leave allows up to 3")).toBeInTheDocument();
    expect(screen.getByText("Rūta has 18 days left")).toBeInTheDocument();
    expect(screen.getByText("days left after")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Approve anyway" }));
    expect(mockHold).toHaveBeenCalledWith(expect.objectContaining({
      payload: expect.objectContaining({ acceptShortBalance: false, acceptRuleBreaks: true }),
    }));
  });

  it("asks nothing where the policy lets the balance go below zero", () => {
    mockContext = context({
      awaitingYou: true,
      balance: partialMock<NonNullable<TimeOffDecisionContext["balance"]>>({ currentBalance: 3, pendingBalance: 5, availableBalance: -2 }),
    });
    open();
    expect(screen.getByText("−2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Approve" })).toBeInTheDocument();
    expect(screen.queryByText("Outside the policy")).not.toBeInTheDocument();
  });

  it("keeps saying it on approved leave, in the past tense, and to the person themselves", () => {
    mockMe = "ruta";
    mockContext = context({
      status: "APPROVED",
      brokenRules: [{ rule: "BALANCE", limit: 0, actual: 5, unit: "DAYS", available: 3 }],
    });
    open();
    expect(screen.getByText("You had 3 days left. This request needed 5")).toBeInTheDocument();
  });

  it("draws one balance row for a request across the period boundary, as the window does", () => {
    mockContext = context({
      awaitingYou: true,
      request: { ...context().request, requestedAmount: 1, laterParts: [{ balanceId: "b-next", amount: 0.5 }] },
      balance: partialMock<NonNullable<TimeOffDecisionContext["balance"]>>({
        currentBalance: 20.5, availableBalance: 20, periodStart: "2026-01-01", periodEnd: "2026-12-31",
      }),
      laterBalances: [partialMock<NonNullable<TimeOffDecisionContext["balance"]>>({
        currentBalance: 25, availableBalance: 24.5, periodStart: "2027-01-01", periodEnd: "2027-12-31",
      })],
    });
    open();
    expect(screen.getByText("0.5 of them come from 2027")).toBeInTheDocument();
    expect(screen.getByText("20")).toBeInTheDocument();
    expect(screen.getByText("days left in 2026")).toBeInTheDocument();
    // The next period's own figure is not shown.
    expect(screen.queryByText("24.5")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Approve anyway" })).not.toBeInTheDocument();
  });

  it("asks Approve anyway when the next period's part is short", () => {
    mockContext = context({
      awaitingYou: true,
      request: { ...context().request, requestedAmount: 3, laterParts: [{ balanceId: "b-next", amount: 2 }] },
      balance: partialMock<NonNullable<TimeOffDecisionContext["balance"]>>({
        currentBalance: 10, availableBalance: 9, periodStart: "2026-01-01", periodEnd: "2026-12-31",
      }),
      laterBalances: [partialMock<NonNullable<TimeOffDecisionContext["balance"]>>({
        currentBalance: 0, availableBalance: -2, periodStart: "2027-01-01", periodEnd: "2027-12-31",
      })],
      shortBalance: true,
      policyName: "Annual leave",
      brokenRules: [{
        rule: "BALANCE", limit: 0, actual: 2, unit: "DAYS", available: 0, periodStart: "2027-01-01", periodEnd: "2027-12-31",
      }],
    });
    open();
    expect(screen.getByText("Rūta has 0 days left in 2027. This request needs 2, and Annual leave can’t go below zero")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Approve anyway" })).toBeInTheDocument();
  });

  it("keeps the badge Approved while its approver answers a cancel ask", async () => {
    mockContext = context({
      status: "CANCELLATION_PENDING",
      awaitingYou: true,
      canAnswerCancellation: true,
      request: { ...context().request, status: "CANCELLATION_PENDING" as never, cancellationReason: "The trip moved to January" },
    });
    open();
    expect(screen.getByText("Approved")).toBeInTheDocument();
    expect(screen.getByText("Rūta asks to cancel this time off")).toBeInTheDocument();
    expect(screen.getByText("The 5 days go back to Rūta’s balance if you agree")).toBeInTheDocument();
    expect(screen.getByText("+5 working days back")).toBeInTheDocument();
    expect(screen.getByText("23")).toBeInTheDocument();
    expect(screen.getByText("The trip moved to January")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel time off" }));
    await waitFor(() =>
      expect(mockHold).toHaveBeenCalledWith(expect.objectContaining({ kind: "TIME_OFF_CANCELLATION_CONFIRM", targetId: "r1" })),
    );
    expect(screen.getByRole("button", { name: "Keep it" })).toBeInTheDocument();
  });

  it("draws a chain of several for an approver as steps, in order, with the reader as You", () => {
    mockContext = context({
      awaitingYou: true,
      chain: { mode: "SEQUENTIAL", ordered: true, total: 3, required: 3, approved: 1, approvedByNames: [] },
      steps: [
        step({ approvalOrder: 1, approverType: "MANAGER", askedUserId: "m", askedUserName: "Meryem Alaoui", signed: true,
          decidedByName: "Meryem Alaoui", decidedAt: "2026-11-20T10:00:00Z", state: "DONE" }),
        step({ approvalOrder: 2, askedUserId: "me", askedUserName: "Lena Novak", state: "NOW" }),
        step({ approvalOrder: 3, askedUserId: "t", askedUserName: "Tomas Petrauskas", state: "NOT_YET" }),
      ],
    });
    open();
    const list = screen.getByText("Who approves").closest("div")!.parentElement!;
    expect(within(list).getByText("1 of 3 approved")).toBeInTheDocument();
    expect(within(list).getByText("You")).toBeInTheDocument();
    expect(within(list).getByText("Waiting for you")).toBeInTheDocument();
    expect(within(list).getByText("After you")).toBeInTheDocument();
    expect(within(list).getByText(/^Manager · Approved/)).toBeInTheDocument();
    expect(screen.queryByText("Waiting for approval")).not.toBeInTheDocument();
  });

  it("gives every lead of the person's teams a step of their own, the reader as You", () => {
    mockContext = context({
      awaitingYou: true,
      chain: { mode: "SEQUENTIAL", ordered: true, total: 3, required: 3, approved: 0, approvedByNames: [] },
      steps: [
        step({ approvalOrder: 1, approverType: "TEAM_LEAD", askedUserId: "m", askedUserName: "Meryem Alaoui", state: "NOW" }),
        step({ approvalOrder: 2, approverType: "TEAM_LEAD", askedUserId: "me", askedUserName: "Lena Novak", state: "NOW" }),
        step({ approvalOrder: 3, askedUserId: "t", askedUserName: "Tomas Petrauskas", state: "NOT_YET" }),
      ],
    });
    open();
    expect(screen.getByText("Meryem Alaoui")).toBeInTheDocument();
    expect(screen.getByText("Team lead · Waiting")).toBeInTheDocument();
    expect(screen.getByText("Team lead · Waiting for you")).toBeInTheDocument();
  });

  it("counts an any-N chain without an \"of\": \"1 approved\"", () => {
    mockContext = context({
      awaitingYou: true,
      chain: { mode: "N_OF_M", ordered: false, total: 3, required: 2, approved: 1, approvedByNames: [] },
      steps: [
        step({ approvalOrder: 1, askedUserId: "m", askedUserName: "Meryem Alaoui", state: "NOW" }),
        step({ approvalOrder: 2, askedUserId: "t", askedUserName: "Tomas Petrauskas", signed: true,
          decidedByName: "Tomas Petrauskas", decidedAt: "2026-11-20T10:00:00Z", state: "DONE" }),
        step({ approvalOrder: 3, askedUserId: "me", askedUserName: "Lena Novak", state: "NOW" }),
      ],
    });
    open();
    const list = screen.getByText("Any 2 of 3").closest("div")!.parentElement!;
    expect(within(list).getByText("1 approved")).toBeInTheDocument();
    expect(within(list).queryByText("1 of 2 approved")).not.toBeInTheDocument();
  });

  it("says the approver's job title on the role line when the step carries one", () => {
    mockContext = context({
      awaitingYou: true,
      chain: { mode: "SEQUENTIAL", ordered: true, total: 2, required: 2, approved: 1, approvedByNames: [] },
      steps: [
        step({ approvalOrder: 1, approverType: "MANAGER", askedUserId: "m", askedUserName: "Meryem Alaoui", signed: true,
          decidedByName: "Meryem Alaoui", decidedAt: "2026-11-20T10:00:00Z", state: "DONE",
          approverJobTitle: "Head of Design" }),
        step({ approvalOrder: 2, askedUserId: "me", askedUserName: "Lena Novak", state: "NOW" }),
      ],
    });
    open();
    const list = screen.getByText("Who approves").closest("div")!.parentElement!;
    expect(within(list).getByText(/^Head of Design · Approved/)).toBeInTheDocument();
    expect(within(list).queryByText(/^Manager ·/)).not.toBeInTheDocument();
  });
});

describe("LeaveRequestDialog — a cancellation nobody made", () => {
  it("words the system's cause in the reader's language rather than leaving it blank", () => {
    mockMe = "ruta";
    const base = context({ status: "CANCELLED" });
    mockContext = { ...base, request: { ...base.request, cancellationCause: "POLICY_ARCHIVED" } };
    open();
    expect(screen.getByText("Cancelled automatically")).toBeInTheDocument();
    expect(screen.getByText("The policy was archived.")).toBeInTheDocument();
  });
});

describe("LeaveRequestDialog — an administrator", () => {
  it("may change the dates of agreed leave", () => {
    mockContext = context({ status: "APPROVED", canEdit: true });
    render(<LeaveRequestDialog requestId="r1" onClose={jest.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Edit dates" }));
    expect(screen.getByTestId("edit-dates")).toBeInTheDocument();
  });

  it("cancels agreed leave after a confirm, and removes leave that is over", async () => {
    mockContext = context({ status: "APPROVED", canEdit: true, cancel: "AT_ONCE" });
    mockContext.request.startDate = "2099-11-30";
    mockContext.request.endDate = "2099-12-04";
    const { unmount } = open();
    fireEvent.click(screen.getByRole("button", { name: "Cancel time off" }));
    expect(mockCancel).not.toHaveBeenCalled();
    expect(screen.getByTestId("cancel-confirm")).toHaveTextContent("agreed");
    unmount();

    mockContext = context({ status: "APPROVED", canEdit: true, cancel: "REMOVE" });
    mockContext.request.startDate = "2020-03-02";
    mockContext.request.endDate = "2020-03-04";
    open();
    fireEvent.click(screen.getByRole("button", { name: "Remove time off" }));
    expect(screen.getByTestId("cancel-confirm")).toHaveTextContent("past");
  });

  it("is the only reader offered it", () => {
    mockContext = context({ status: "APPROVED" });
    render(<LeaveRequestDialog requestId="r1" onClose={jest.fn()} />);
    expect(screen.queryByRole("button", { name: "Edit dates" })).toBeNull();
  });
});
