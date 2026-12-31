import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { partialMock } from "@/test/types";
import { ActionStatus } from "@/components/models/ActionStatus";
import { TooltipProvider } from "@/components/desact/tooltip";
import type { TimeOffRequest } from "@/models/timeOff";
import type { WaitingOnMe, WaitingRequestRow } from "@/models/notifications";
import type { DeckCard } from "@/components/modules/waiting/lib/deck";
import { WaitingPanel } from "./WaitingPanel";

const mockApprove = jest.fn();
const mockHeld = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }), usePathname: () => "/inbox", useSearchParams: () => new URLSearchParams() }));
jest.mock("@/components/modules/waiting/lib/answersHeld", () => ({ setAnswersHeld: (held: boolean) => mockHeld(held) }));
jest.mock("@/components/hooks/useCompanyToday", () => ({ useCompanyToday: () => "2026-12-31" }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "me" }) }));
jest.mock("@/components/modules/waiting/lib/cards", () => ({ KIND_ICON: { TIME_OFF: [] }, hrefOf: () => "/inbox?leaveRequest=r1", finishFields: () => [] }));
jest.mock("@/components/modules/waiting/hooks/useChangeLine", () => ({ useChangeLine: () => () => "" }));
jest.mock("@/components/modules/waiting/hooks/useAnswers", () => ({ useAnswers: () => ({ approve: mockApprove, markDone: jest.fn() }) }));
jest.mock("@/components/modules/waiting/components/DecisionDeck", () => ({
  DecisionDeck: ({ deck }: { deck: DeckCard[] }) => <p>deck of {deck.length}</p>,
}));
jest.mock("@/components/modules/profileChanges", () => ({ DeclineChangeDialog: () => null, useFieldNames: () => ({ list: () => "" }) }));
jest.mock("@/components/modules/organization/modules/profile/components/DetailsRequest", () => ({ FinishProfileWindow: () => null }));
jest.mock("@/components/modules/timeOff/DeclineLeaveDialog", () => ({
  DeclineLeaveDialog: ({ target, onDeclined }: { target: unknown; onDeclined?: () => void }) => (target ? <button type="button" onClick={onDeclined}>Really decline</button> : null),
}));

const request = partialMock<TimeOffRequest>({
  id: "r1", version: 1, unit: "DAYS", requestedAmount: 5, startDate: "2027-01-11", endDate: "2027-01-15", status: "PENDING" as TimeOffRequest["status"],
});
const card: DeckCard = { key: "time-off:r1", group: "DECIDE", kind: "TIME_OFF", request };
const row = partialMock<WaitingRequestRow>({
  requestId: "r1", firstName: "Lena", person: { id: "u1", name: "Lena Novak" }, policyName: "Vacation", decidesNext: "Priya Shah", shortBalance: false, againstPolicy: false,
});
const refetch = jest.fn().mockResolvedValue(undefined);

const panel = (deck: DeckCard[], over: { row?: Partial<WaitingRequestRow>; view?: "LIST" | "STACK"; phone?: boolean } = {}) => (
  <TooltipProvider>
    <WaitingPanel
      waiting={partialMock<React.ComponentProps<typeof WaitingPanel>["waiting"]>({
        deck, waiting: partialMock<WaitingOnMe>({ requestRows: [{ ...row, ...over.row }] }), refetch,
      })}
      view={over.view ?? "LIST"}
      onView={jest.fn()}
      phone={over.phone ?? false}
      onAnswering={jest.fn()}
    />
  </TooltipProvider>
);

beforeEach(() => jest.clearAllMocks());

describe("what waits, as rows", () => {
  it("says who wants what, and opens the request", () => {
    render(panel([card]));
    expect(screen.getByRole("link", { name: "Lena Novak wants 5 days of vacation" })).toHaveAttribute("href", "/inbox?leaveRequest=r1");
  });

  it("keeps the approved row until its Undo is over, says who decides next, and holds the lists meanwhile", async () => {
    mockApprove.mockResolvedValue(true);
    const user = userEvent.setup();
    const { rerender } = render(panel([card]));
    await user.click(screen.getByRole("button", { name: "Approve" }));
    expect(mockHeld).toHaveBeenCalledWith(true);
    expect(mockHeld.mock.invocationCallOrder[0]).toBeLessThan(mockApprove.mock.invocationCallOrder[0]);

    rerender(panel([]));
    const list = screen.getByRole("list");
    expect(within(list).getByRole("status")).toHaveTextContent("Approved");
    expect(within(list).getByText(/Priya Shah decides next/)).toBeInTheDocument();
    expect(within(list).queryByRole("button", { name: "Decline" })).not.toBeInTheDocument();

    const back = mockApprove.mock.calls[0][2] as { onUndone?: () => void; onTakenBack: () => void };
    expect(back.onUndone).toBeUndefined();
    await act(async () => back.onTakenBack());
    expect(refetch).toHaveBeenCalled();
    expect(screen.getByText("Nothing is waiting on you")).toBeInTheDocument();
    await waitFor(() => expect(mockHeld).toHaveBeenLastCalledWith(false));
  });

  it("asks before going against the policy, by the button's own words, and passes what was accepted", async () => {
    mockApprove.mockResolvedValue(true);
    render(panel([card], { row: { againstPolicy: true, shortBalance: true } }));
    await userEvent.click(screen.getByRole("button", { name: "Approve anyway" }));
    expect(mockApprove.mock.calls[0][1]).toEqual({ acceptShortBalance: true, acceptRuleBreaks: true, name: "Lena" });
  });

  it("says that somebody answered first, and leaves only Clear", async () => {
    mockApprove.mockImplementation(async (_card, _accepted, _release, refused) => {
      refused({ status: ActionStatus.ERROR, errorMessage: "Priya already approved this." });
      return false;
    });
    const { rerender } = render(panel([card]));
    await userEvent.click(screen.getByRole("button", { name: "Approve" }));
    rerender(panel([]));
    expect(await screen.findByText("Priya already approved this.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Approve" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByText("Nothing is waiting on you")).toBeInTheDocument();
  });

  it("shows Declined for a moment after the window closed on it", async () => {
    const { rerender } = render(panel([card]));
    await userEvent.click(screen.getByRole("button", { name: "Decline" }));
    await userEvent.click(screen.getByRole("button", { name: "Really decline" }));
    rerender(panel([]));
    expect(screen.getByRole("status")).toHaveTextContent("Declined");
  });

  it("is a deck where the reader picked it, and always a list on a phone", () => {
    const { rerender } = render(panel([card], { view: "STACK" }));
    expect(screen.getByText("deck of 1")).toBeInTheDocument();
    rerender(panel([card], { view: "STACK", phone: true }));
    expect(screen.getByRole("list")).toBeInTheDocument();
  });
});
