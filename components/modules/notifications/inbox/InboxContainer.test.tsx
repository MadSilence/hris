import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { partialMock } from "@/test/types";
import { TooltipProvider } from "@/components/desact/tooltip";
import type { InboxDay, Notification, WaitingOnMe } from "@/models/notifications";
import { InboxContainer } from "./InboxContainer";
import { HistoryContainer } from "./HistoryContainer";
import { groupByDay } from "./UpdateDays";

const mockClear = jest.fn();
const mockClearDay = jest.fn();
const mockMoveBack = jest.fn();
const mockHold = jest.fn();
const mockUndoToast = jest.fn();
const mockSave = jest.fn();
let mockPages: Record<string, unknown>;
let mockDeck: Record<string, unknown>;
jest.mock("@/components/hooks/useSaveUserSettings", () => ({ useSaveUserSettings: () => ({ mutate: mockSave }) }));
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }), usePathname: () => "/inbox", useSearchParams: () => new URLSearchParams() }));
jest.mock("@/components/modules/notifications/hooks/useNotifications", () => ({
  useNotificationPages: () => mockPages,
}));
jest.mock("@/lib/queryKeys/notifications", () => ({ ...jest.requireActual<object>("@/lib/queryKeys/notifications"), useInvalidateNotifications: () => jest.fn() }));
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: (held: unknown) => mockHold(held) }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "me" }) }));
jest.mock("@/components/modules/notifications/hooks/useNotificationMutations", () => ({
  useClearNotifications: () => ({ mutateAsync: mockClear }),
  useClearInboxDay: () => ({ mutateAsync: mockClearDay }),
  useMoveNotificationsBack: () => ({ mutateAsync: mockMoveBack }),
}));
jest.mock("@/components/modules/userSettings/hooks", () => ({
  useUserSettings: () => ({ data: { inboxView: "STACK" } }),
}));
jest.mock("@/components/modules/waiting/hooks/useDeck", () => ({ useDeck: () => mockDeck }));
jest.mock("./WaitingPanel", () => ({
  WaitingPanel: ({ view }: { view: string }) => <p>panel {view}</p>,
  WaitingPanelSkeleton: () => <p>panel loading</p>,
}));
jest.mock("@/lib/feedback/undoToast", () => ({ showUndoToast: (toast: unknown) => mockUndoToast(toast) }));

const line = (id: string, createdAt: string, over: Partial<Notification> = {}): Notification => ({
  id, createdAt, type: "HUB_POST_PUBLISHED", category: "HUB", params: { authorName: id, postTitle: "News" },
  targetType: null, targetId: null, sourceType: null, sourceId: null, outcome: null, ...over,
});
const days = (count: number | null): InboxDay[] => [
  { key: "TODAY", from: "2026-12-30T23:00:00Z", to: "2026-12-31T23:00:00Z", count },
  { key: "YESTERDAY", from: "2026-12-29T23:00:00Z", to: "2026-12-30T23:00:00Z", count },
];
const pagesOf = (items: Notification[], count: number | null = 7) => ({
  data: { pages: [{ items, nextCursor: null, days: days(count) }] }, isLoading: false, error: null, hasNextPage: false, isFetchingNextPage: false, refetch: jest.fn(),
});
const show = (ui: React.ReactElement) => render(<TooltipProvider>{ui}</TooltipProvider>);

beforeEach(() => {
  jest.clearAllMocks();
  mockPages = pagesOf([line("Ann", "2026-12-31T08:00:00Z"), line("Bob", "2026-12-30T08:00:00Z")]);
  mockDeck = { deck: [{ key: "x" }], waiting: partialMock<WaitingOnMe>({}), loading: false, error: null, refetch: jest.fn() };
});

describe("the inbox", () => {
  it("cuts the lines into the server's days, a border line into the later one", () => {
    const groups = groupByDay([line("a", "2026-12-30T23:00:00Z"), line("b", "2026-12-30T22:59:59Z")], days(null));
    expect(groups.map((g) => [g.day.key, g.items.map((i) => i.id)])).toEqual([["TODAY", ["a"]], ["YESTERDAY", ["b"]]]);
  });

  it("clears one line and a whole day, both with Undo", async () => {
    mockClear.mockResolvedValue(undefined);
    mockClearDay.mockResolvedValue(["1", "2", "3"]);
    show(<InboxContainer />);
    const today = screen.getByRole("region", { name: "Today" });
    expect(within(today).getByText("7")).toBeInTheDocument();
    await userEvent.click(within(today).getByRole("button", { name: "Clear" }));
    await waitFor(() => expect(mockUndoToast).toHaveBeenCalledWith(expect.objectContaining({ message: "Notification cleared" })));
    expect(mockClear).toHaveBeenCalledWith(["Ann"]);

    await userEvent.click(within(today).getByRole("button", { name: "Clear all: Today" }));
    await waitFor(() => expect(mockUndoToast).toHaveBeenLastCalledWith(expect.objectContaining({ message: "3 notifications cleared" })));
    mockMoveBack.mockResolvedValue(undefined);
    await mockUndoToast.mock.lastCall?.[0].onUndo();
    expect(mockMoveBack).toHaveBeenCalledWith(["1", "2", "3"]);
  });

  it("opens in the view this person kept", () => {
    show(<InboxContainer />);
    expect(screen.getByText("panel STACK")).toBeInTheDocument();
  });

  it("is one empty page only when nothing waits and nothing happened", () => {
    mockPages = pagesOf([]);
    const { unmount } = show(<InboxContainer />);
    expect(screen.queryByText("You’re all caught up")).not.toBeInTheDocument();
    unmount();
    mockDeck = { ...mockDeck, deck: [] };
    show(<InboxContainer />);
    expect(screen.getByText("You’re all caught up")).toBeInTheDocument();
  });

  it("says it could not load rather than that nothing is there", () => {
    mockPages = { ...pagesOf([]), data: undefined, error: new Error("down") };
    show(<InboxContainer />);
    expect(screen.getByText("We couldn’t load your inbox")).toBeInTheDocument();
  });

  it("deletes a test run's items at once, with Undo, and leaves out the ones on their way out", async () => {
    mockHold.mockResolvedValue(true);
    const runs = [
      { automationId: "f1", flowName: "New hire", count: 2, refIds: [], leaving: false },
      { automationId: null, flowName: null, count: 1, refIds: [], leaving: false },
      { automationId: "f2", flowName: "Leaver", count: 1, refIds: [], leaving: true },
    ];
    mockDeck = { ...mockDeck, waiting: partialMock<WaitingOnMe>({ testRuns: runs }) };
    show(<InboxContainer />);
    expect(screen.getByText("2 test items from “New hire” are here")).toBeInTheDocument();
    expect(screen.queryByText(/Leaver/)).not.toBeInTheDocument();
    const buttons = screen.getAllByRole("button", { name: "Delete test items" });
    await userEvent.click(buttons[0]);
    expect(mockHold).toHaveBeenLastCalledWith(expect.objectContaining({ kind: "TEST_ITEMS_DELETE", targetId: "f1" }));
    await userEvent.click(buttons[1]);
    expect(mockHold).toHaveBeenLastCalledWith(expect.objectContaining({ targetId: "me" }));
  });
});

describe("the inbox's history", () => {
  it("names each answer, and offers a way back only for what asked nothing", async () => {
    mockPages = pagesOf([line("Ann", "2026-12-31T08:00:00Z", { outcome: "DECLINED" }), line("Bob", "2026-12-30T08:00:00Z")], null);
    mockMoveBack.mockResolvedValue(undefined);
    show(<HistoryContainer />);
    expect(within(screen.getByRole("region", { name: "Today" })).getByText("Declined")).toBeInTheDocument();
    const back = screen.getAllByRole("button", { name: "Move to Inbox" });
    expect(back).toHaveLength(1);
    await userEvent.click(back[0]);
    expect(mockMoveBack).toHaveBeenCalledWith(["Bob"]);
    await waitFor(() => expect(mockUndoToast).toHaveBeenCalledWith(expect.objectContaining({ message: "Moved to Inbox" })));
  });
});
