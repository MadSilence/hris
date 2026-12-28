import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { partialMock } from "@/test/types";
import type { TimeOffDecisionContext, TimeOffRequest } from "@/models/timeOff";
import { WaitingOnYouWidget } from "./WaitingOnYouWidget";

const request = partialMock<TimeOffRequest>({
  id: "r1", userId: "lena", policyId: "p1", status: "PENDING" as TimeOffRequest["status"], requestedAmount: 5, version: 7,
  startDate: "2099-06-01", endDate: "2099-06-05", createdAt: "2026-12-20T10:00:00Z",
});
let mockContext: TimeOffDecisionContext;
const mockApprove = jest.fn();
let mockRequests: TimeOffRequest[] = [request];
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
  useSaveHomeSettings: () => ({ mutate: jest.fn() }),
}));
jest.mock("@/components/modules/notifications/hooks/useWaitingOnMe", () => ({
  useWaitingOnMe: () => ({ data: { requests: mockRequests, tasks: [] }, isLoading: false, error: null }),
}));
jest.mock("@/components/modules/timeOff/lib/requestQuery", () => ({ useLeaveRequestContext: () => ({ data: mockContext }) }));
jest.mock("@/components/modules/timeOff/lib/useLeaveRequestHref", () => ({ useLeaveRequestHref: () => (id: string) => `/leave/${id}` }));
jest.mock("@/components/modules/timeOff/lib/useInvalidateLeave", () => ({ useInvalidateLeave: () => jest.fn() }));
jest.mock("@/components/modules/timeOff/lib/useApproveLeave", () => ({ useApproveLeave: () => mockApprove }));
jest.mock("@/components/modules/timeOff/DeclineLeaveDialog", () => ({ DeclineLeaveDialog: () => null }));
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
