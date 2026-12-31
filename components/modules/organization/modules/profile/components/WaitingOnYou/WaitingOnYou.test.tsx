import { act, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import userEvent from "@testing-library/user-event";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { WaitingOnYou } from "./WaitingOnYou";

jest.mock("@/components/hooks/useCompanyToday", () => ({
  useCompanyToday: () => jest.requireActual("@/lib/date").dateToISO(new Date()),
}));
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
const invalidateLeave = jest.fn();
jest.mock("@/components/modules/timeOff/lib/useInvalidateLeave", () => ({
  useInvalidateLeave: () => invalidateLeave,
}));

let mockShort = false;
let mockPolicies: { id: string; name: string }[] = [];
jest.mock("@/components/modules/timeOff/lib/requestQuery", () => ({
  ...jest.requireActual("@/components/modules/timeOff/lib/requestQuery"),
  useLeaveRequestContext: () => ({ data: { shortBalance: mockShort } }),
}));

const request = (id: string, createdAt: string) => ({
  id,
  userId: "anna",
  policyId: "p1",
  status: "PENDING",
  startDate: "2026-11-23",
  endDate: "2026-11-24",
  requestedAmount: 2,
  version: 4,
  createdAt,
});

jest.mock("@/components/hooks/useWaitingOnMe", () => ({
  useWaitingOnMe: () => ({
    data: { requests: [request("r1", "2026-11-01"), request("r2", "2026-11-02"), request("r3", "2026-11-03")] },
  }),
}));
jest.mock("@/components/modules/timeOff/data/useTimeOffPolicies", () => ({
  useTimeOffPolicies: () => ({ data: mockPolicies }),
}));
jest.mock("@/components/modules/reviews/hooks", () => ({ useMyReviews: () => ({ data: { toWrite: [] } }) }));

const withQueries = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
);
const renderBar = () => render(<WaitingOnYou userId="anna" firstName="Anna" />, { wrapper: withQueries });

/** A hold the test answers when it chooses. */
const pendingHold = () => {
  let answer: (held: boolean) => void = () => undefined;
  jest.mocked(holdWithUndo).mockReturnValueOnce(new Promise<boolean>((resolve) => { answer = resolve; }));
  return (held: boolean) => act(async () => { answer(held); });
};

/** The decision bar and Approve held on the server with Undo. */
describe("WaitingOnYou", () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date("2026-11-10T10:00:00"), advanceTimers: true });
    jest.mocked(holdWithUndo).mockReset().mockResolvedValue(true);
    window.sessionStorage.clear();
    mockShort = false;
    mockPolicies = [{ id: "p1", name: "Annual Leave" }];
  });
  afterEach(() => jest.useRealTimers());

  it("counts what waits and shows the oldest in one strip; Not now brings up the next", async () => {
    const user = userEvent.setup();
    renderBar();
    expect(screen.getByRole("heading", { name: /Waiting on you\s*3/ })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Approve" })).toHaveLength(1);
    expect(screen.getByText(/Anna asked for/).closest("p")).toHaveTextContent(/^Time off · Anna asked for Mon, 23 – Tue, 24 Nov off/);

    await user.click(screen.getByRole("button", { name: "Not now" }));
    expect(screen.getByRole("heading", { name: /Waiting on you\s*2/ })).toBeInTheDocument();
  });

  it("names the policy, and leaves no gap where the reader may not know it", () => {
    const { unmount } = renderBar();
    expect(screen.getByText(/Anna asked for/).closest("p")).toHaveTextContent(/off · Annual Leave, 2 days/);
    unmount();
    mockPolicies = [];
    renderBar();
    expect(screen.getByText(/Anna asked for/).closest("p")).toHaveTextContent(/off · 2 days/);
  });

  it("says Overdue once the first day has come", () => {
    jest.setSystemTime(new Date("2026-11-23T10:00:00"));
    renderBar();
    expect(screen.getByText(/Anna asked for/).closest("p")).toHaveTextContent(/^Time off · Overdue · Anna asked for/);
  });

  it("holds an approval on the server: the strip goes at once, and nothing is kept back on the page", async () => {
    const user = userEvent.setup();
    const answer = pendingHold();
    const { unmount } = renderBar();

    await user.click(screen.getByRole("button", { name: "Approve" }));
    expect(screen.getByRole("heading", { name: /Waiting on you\s*2/ })).toBeInTheDocument();
    expect(holdWithUndo).toHaveBeenCalledWith(expect.objectContaining({
      kind: "TIME_OFF_APPROVE",
      targetId: "r1",
      payload: { version: 4, acceptShortBalance: false, acceptRuleBreaks: false },
      message: "You approved Anna’s time off",
      invalidate: invalidateLeave,
    }));

    await answer(true);
    unmount();
    expect(holdWithUndo).toHaveBeenCalledTimes(1);
  });

  it("says Approve anyway, and means it, when the balance is short", async () => {
    mockShort = true;
    const user = userEvent.setup();
    renderBar();
    await user.click(screen.getByRole("button", { name: "Approve anyway" }));
    expect(holdWithUndo).toHaveBeenCalledWith(
      expect.objectContaining({ payload: { version: 4, acceptShortBalance: true, acceptRuleBreaks: true } }),
    );
  });

  it("brings the strip back when the hold is refused", async () => {
    const user = userEvent.setup();
    const answer = pendingHold();
    renderBar();

    await user.click(screen.getByRole("button", { name: "Approve" }));
    expect(screen.getByRole("heading", { name: /Waiting on you\s*2/ })).toBeInTheDocument();
    await answer(false);
    expect(screen.getByRole("heading", { name: /Waiting on you\s*3/ })).toBeInTheDocument();
  });
});
