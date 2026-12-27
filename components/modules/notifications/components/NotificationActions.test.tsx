import { act, render as renderBare, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import userEvent from "@testing-library/user-event";
import type { Notification, NotificationSourceProjection } from "@/models/notifications";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { NotificationActions } from "./NotificationActions";

const queryClient = new QueryClient();
const render = (ui: React.ReactElement) =>
  renderBare(ui, { wrapper: ({ children }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider> });

const hold = jest.mocked(holdWithUndo);
const decideMutateAsync = jest.fn();
const invalidateNotifications = jest.fn();
const markRead = jest.fn();
const showError = jest.fn();

const pending = { decide: false };

/** The shared Decline window, as a stand-in: what it was opened for, and a way to finish it. */
type DeclineProps = {
  target: { requestId: string; startDate: string; endDate: string; policyName?: string | null; firstName?: string | null } | null;
  onClose: () => void;
  onDeclined?: () => void;
};
const declineOpenedFor = jest.fn();

jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
jest.mock("@/components/modules/timeOff/lib/useInvalidateLeaveAnswer", () => ({ useInvalidateLeaveAnswer: () => jest.fn() }));
jest.mock("@/components/modules/timeOff/DeclineLeaveDialog", () => ({
  DeclineLeaveDialog: ({ target, onClose, onDeclined }: DeclineProps) => {
    if (!target) return null;
    declineOpenedFor(target);
    return (
      <div role="dialog" aria-label="Decline window">
        <button type="button" onClick={() => { onDeclined?.(); onClose(); }}>Confirm decline</button>
        <button type="button" onClick={onClose}>Close window</button>
      </div>
    );
  },
}));
jest.mock(
  "@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useDecideCancellation",
  () => ({
    useDecideCancellation: () => ({
      mutateAsync: (...args: unknown[]) => decideMutateAsync(...args),
      isPending: pending.decide,
    }),
  }),
);
jest.mock("@/components/modules/notifications/hooks/useNotifications", () => ({
  useInvalidateNotifications: () => (...args: unknown[]) => invalidateNotifications(...args),
}));
jest.mock("@/components/modules/notifications/hooks/useNotificationMutations", () => ({
  useMarkNotificationRead: () => ({ mutate: (...args: unknown[]) => markRead(...args) }),
}));
jest.mock("@/lib/errors/errorToast", () => ({
  showError: (...args: unknown[]) => showError(...args),
}));
jest.mock("@/components/modules/notifications/components/TaskSourceActions", () => ({
  ...jest.requireActual("@/components/modules/notifications/components/TaskSourceActions"),
  TaskSourceActions: () => <div>task actions</div>,
}));

const source = (over: Partial<NotificationSourceProjection> = {}): NotificationSourceProjection => ({
  type: "TIME_OFF_REQUEST",
  id: "req-1",
  status: "PENDING",
  open: true,
  details: null,
  ...over,
});

const notification = (over: Partial<Notification> = {}): Notification => ({
  id: "n-1",
  type: "TIMEOFF_APPROVAL_REQUESTED",
  category: "APPROVALS",
  params: {
    requesterId: "user-7",
    requesterName: "Anna Smith",
    startDate: "2026-11-30",
    endDate: "2026-12-04",
    policyName: "Annual leave",
  },
  targetType: "TIME_OFF_REQUEST",
  targetId: "req-1",
  sourceType: "TIME_OFF_REQUEST",
  sourceId: "req-1",
  seen: true,
  read: false,
  starred: false,
  createdAt: "2026-11-10T08:00:00Z",
  source: source(),
  ...over,
});

const cancellation = (over: Partial<Notification> = {}) =>
  notification({ type: "TIMEOFF_CANCELLATION_REQUESTED", ...over });

beforeEach(() => {
  hold.mockReset().mockResolvedValue(true);
  pending.decide = false;
  declineOpenedFor.mockReset();
});

describe("NotificationActions — which controls a line gets", () => {
  it("hands a task source to the task controls", () => {
    render(
      <NotificationActions
        notification={notification({ type: "TASK_ASSIGNED", source: source({ type: "TASK", id: "task-1" }) })}
      />,
    );

    expect(screen.getByText("task actions")).toBeInTheDocument();
  });

  it("renders nothing for a type that asks nothing", () => {
    const { container } = render(<NotificationActions notification={notification({ type: "TIMEOFF_REQUEST_APPROVED" })} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing for an actionable type with no live source", () => {
    const { container } = render(<NotificationActions notification={notification({ source: null })} />);

    expect(container).toBeEmptyDOMElement();
  });
});

describe("NotificationActions — a closed question shows its outcome", () => {
  it.each([
    ["APPROVED", "Approved"],
    ["APPROVED_BY_YOU", "You approved · waiting for the rest of the chain"],
    ["CANCELLATION_PENDING", "Approved"],
    ["REJECTED", "Declined"],
    ["CANCELLED", "Canceled"],
    ["REPLACED", "Asked again in a newer request"],
  ])("an approval request in %s reads as %s", (status, text) => {
    render(<NotificationActions notification={notification({ source: source({ open: false, status }) })} />);

    expect(screen.getByText(text)).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it.each([
    ["CANCELLED", "Cancellation approved"],
    ["APPROVED", "The time off stays"],
    ["REPLACED", "Asked again in a newer request"],
  ])("a cancellation request in %s reads as %s", (status, text) => {
    render(<NotificationActions notification={cancellation({ source: source({ open: false, status }) })} />);

    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it("shows nothing for a closed status it has no words for", () => {
    const { container } = render(
      <NotificationActions notification={cancellation({ source: source({ open: false, status: "REJECTED" }) })} />,
    );

    expect(container).toBeEmptyDOMElement();
  });
});

describe("NotificationActions — approving and declining a request", () => {
  it("approves, held for Undo as on Home, says so and marks the line read", async () => {
    render(<NotificationActions notification={notification()} />);

    await userEvent.click(screen.getByRole("button", { name: "Approve" }));

    expect(hold).toHaveBeenCalledWith(
      expect.objectContaining({ kind: "TIME_OFF_APPROVE", targetId: "req-1", payload: { acceptShortBalance: false, acceptRuleBreaks: false } }),
    );
    await waitFor(() => expect(markRead).toHaveBeenCalledWith("n-1"));
    expect(screen.queryByRole("button", { name: "Approve" })).not.toBeInTheDocument();
    expect(screen.getByText("Approved")).toBeInTheDocument();
  });

  it("offers the buttons again when it is undone, or the server refused it at its moment", async () => {
    render(<NotificationActions notification={notification()} />);
    await userEvent.click(screen.getByRole("button", { name: "Approve" }));
    act(() => hold.mock.calls[0][0].onSettled?.());
    expect(screen.getByRole("button", { name: "Approve" })).toBeInTheDocument();
  });

  it("does not mark an already read line read again", async () => {
    render(<NotificationActions notification={notification({ read: true })} />);

    await userEvent.click(screen.getByRole("button", { name: "Approve" }));

    expect(await screen.findByText("Approved")).toBeInTheDocument();
    expect(markRead).not.toHaveBeenCalled();
  });

  it("on a refusal re-reads the inbox without marking it read", async () => {
    hold.mockResolvedValue(false);
    render(<NotificationActions notification={notification()} />);

    await userEvent.click(screen.getByRole("button", { name: "Approve" }));

    await waitFor(() => expect(invalidateNotifications).toHaveBeenCalled());
    expect(markRead).not.toHaveBeenCalled();
  });

  it("Decline opens the shared Decline window for the request — no reason is asked for here", async () => {
    render(<NotificationActions notification={notification()} />);

    expect(screen.queryByRole("button", { name: "Reject" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Decline" }));

    expect(screen.getByRole("dialog", { name: "Decline window" })).toBeInTheDocument();
    expect(declineOpenedFor).toHaveBeenCalledWith({
      requestId: "req-1",
      startDate: "2026-11-30",
      endDate: "2026-12-04",
      policyName: "Annual leave",
      firstName: "Anna Smith",
    });
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("marks the line read once the decline went through", async () => {
    render(<NotificationActions notification={notification()} />);

    await userEvent.click(screen.getByRole("button", { name: "Decline" }));
    await userEvent.click(screen.getByRole("button", { name: "Confirm decline" }));

    expect(markRead).toHaveBeenCalledWith("n-1");
    expect(invalidateNotifications).toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("closing the window answers nothing", async () => {
    render(<NotificationActions notification={notification()} />);

    await userEvent.click(screen.getByRole("button", { name: "Decline" }));
    await userEvent.click(screen.getByRole("button", { name: "Close window" }));

    expect(markRead).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Approve" })).toBeInTheDocument();
  });

  it("disables the buttons while an answer is in flight", async () => {
    hold.mockReturnValue(new Promise(() => undefined));
    render(<NotificationActions notification={notification()} />);
    await userEvent.click(screen.getByRole("button", { name: "Approve" }));

    expect(screen.getByRole("button", { name: "Approve" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Decline" })).toBeDisabled();
  });
});

describe("NotificationActions — answering a cancellation", () => {
  it("approves the cancellation for the requester", async () => {
    render(<NotificationActions notification={cancellation()} />);

    await userEvent.click(screen.getByRole("button", { name: "Approve cancellation" }));

    expect(hold).toHaveBeenCalledWith(expect.objectContaining({ kind: "TIME_OFF_CANCELLATION_CONFIRM", targetId: "req-1" }));
    await waitFor(() => expect(markRead).toHaveBeenCalledWith("n-1"));
  });

  it("declines the cancellation", async () => {
    decideMutateAsync.mockResolvedValue(undefined);
    render(<NotificationActions notification={cancellation()} />);

    await userEvent.click(screen.getByRole("button", { name: "Decline" }));

    expect(decideMutateAsync).toHaveBeenCalledWith({ requestId: "req-1", userId: "user-7", decision: "DECLINE" });
  });

  it("disables both while the decision is in flight", () => {
    pending.decide = true;
    render(<NotificationActions notification={cancellation()} />);

    expect(screen.getByRole("button", { name: "Approve cancellation" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Decline" })).toBeDisabled();
  });
});

describe("NotificationActions — against the policy", () => {
  it("keeps the quick Approve, says anyway, and marks that it goes against the policy", async () => {
    render(<NotificationActions notification={notification({ source: source({ details: { shortBalance: true } }) })} />);

    expect(screen.getByText("Against the policy")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Approve anyway" }));
    expect(hold).toHaveBeenCalledWith(expect.objectContaining({ payload: { acceptShortBalance: true, acceptRuleBreaks: true } }));
  });

  it("says the same of any other rule, and accepts no short balance", async () => {
    render(<NotificationActions notification={notification({ source: source({ details: { againstPolicy: true, shortBalance: false } }) })} />);

    await userEvent.click(screen.getByRole("button", { name: "Approve anyway" }));
    expect(hold).toHaveBeenCalledWith(expect.objectContaining({ payload: { acceptShortBalance: false, acceptRuleBreaks: true } }));
  });

  it("says plain Approve, with no mark, when it breaks nothing", () => {
    render(<NotificationActions notification={notification()} />);

    expect(screen.getByRole("button", { name: "Approve" })).toBeInTheDocument();
    expect(screen.queryByText("Against the policy")).not.toBeInTheDocument();
  });
});
