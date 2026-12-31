import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { CompanyState, GoLiveStatus, TrialView } from "@/models/demo";
import { SubscriptionContainer } from "./SubscriptionContainer";

let state: CompanyState;
let goLive: GoLiveStatus | null;
let trial: TrialView | null;
const retryGoLiveAction = jest.fn();
const sendTrialNoteAction = jest.fn();

const query = (data: unknown) => ({ data, error: null, refetch: jest.fn() });
jest.mock("../hooks", () => ({
  demoQueryKeys: { trial: ["TRIAL"] },
  useCompanyState: () => query(state),
  useGoLiveStatus: () => query(goLive),
  useTrial: () => query(trial),
  useInvalidateDemo: () => jest.fn(),
}));
jest.mock("../actions/goLiveActions", () => ({ retryGoLiveAction: () => retryGoLiveAction() }));
jest.mock("../actions/trialActions", () => ({ dismissTrialGrantAction: jest.fn(),
  sendTrialNoteAction: (...args: unknown[]) => sendTrialNoteAction(...args),
}));
jest.mock("../GoLiveSection", () => ({ GoLiveSection: () => <div>go live row</div> }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ user: { email: "lena@acme.com" } }),
}));
jest.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ setQueryData: jest.fn() }) }));
jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: jest.fn(), push: jest.fn() }),
  usePathname: () => "/settings/admin/subscription",
  useSearchParams: () => new URLSearchParams(),
}));

const asked = (status: GoLiveStatus["status"]): GoLiveStatus => ({
  status, step: null, requestedAt: "2026-11-14T10:00:00Z", requestedByName: "Petr K",
  activatedAt: null, activatedBy: null, finishedAt: null, counts: null, errorDetail: null,
});

describe("SubscriptionContainer", () => {
  beforeEach(() => {
    state = {
      status: "TRIALING", writable: true, isDemo: true, trialEndsAt: "2027-01-07T10:00:00Z",
      trialDaysLeft: 13, readOnlySince: null, goLive: null,
    };
    goLive = null;
    trial = {
      status: "TRIALING", endsAt: "2027-01-07T10:00:00Z", daysLeft: 13, daysTotal: 14, creditsTotal: 500, creditsUsed: 0,
      person: { name: "Ulia", avatarUrl: null }, booking: null, ask: null, grant: null,
    } as TrialView;
    retryGoLiveAction.mockReset();
  });

  it("a trial: its days, going live and the person, and no bar for credits nobody counts", () => {
    render(<SubscriptionContainer />);
    expect(screen.getByText("Free trial")).toBeInTheDocument();
    expect(screen.getByText("1 of 14 used")).toBeInTheDocument();
    expect(screen.getByText("go live row")).toBeInTheDocument();
    expect(screen.getByText("Your person at noddo")).toBeInTheDocument();
    expect(screen.queryByText(/credits/i)).not.toBeInTheDocument();
  });

  it("a trial that ended says so, and still offers more time and going live", () => {
    state = { ...state, status: "READ_ONLY", writable: false };
    trial = { ...trial!, status: "READ_ONLY", daysLeft: 0 };
    render(<SubscriptionContainer />);
    expect(screen.getByText("Trial ended")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ask for more time" })).toBeInTheDocument();
    expect(screen.getByText("go live row")).toBeInTheDocument();
  });

  it("asked for: says it waits and who asked, and offers going live no more", () => {
    goLive = asked("REQUESTED");
    render(<SubscriptionContainer />);
    expect(screen.getByText("Waiting for activation")).toBeInTheDocument();
    expect(screen.getByText(/Requested by Petr K/)).toBeInTheDocument();
    expect(screen.getByText("1 of 14 used")).toBeInTheDocument();
    expect(screen.queryByText("go live row")).not.toBeInTheDocument();
  });

  it("stopped part of the way: it can be tried again from here", async () => {
    retryGoLiveAction.mockResolvedValue({ status: ActionStatus.SUCCESS, data: null });
    goLive = asked("FAILED");
    render(<SubscriptionContainer />);
    expect(screen.getByText("Going live stopped part of the way")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(retryGoLiveAction).toHaveBeenCalled());
  });

  it("live: nothing of the trial is left, only the person, who can be written to", () => {
    state = { ...state, status: "ACTIVE", isDemo: false, trialEndsAt: null, trialDaysLeft: null } as CompanyState;
    goLive = asked("DONE");
    trial = { ...trial!, status: "ACTIVE", daysTotal: 0, daysLeft: 0, endsAt: null } as TrialView;
    render(<SubscriptionContainer />);
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText("Your company is live")).toBeInTheDocument();
    expect(screen.queryByText("Usage")).not.toBeInTheDocument();
    expect(screen.queryByText("go live row")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Write a message" }));
    expect(screen.getByText("Write to Ulia")).toBeInTheDocument();
    expect(screen.queryByText("Want more time?")).not.toBeInTheDocument();

    // The greeting alone is not a message.
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(sendTrialNoteAction).not.toHaveBeenCalled();
  });
});
