import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { DeclineTarget } from "@/components/modules/timeOff/DeclineLeaveDialog";
import type { DeckCard } from "@/components/modules/waiting/lib/deck";
import type { ProfileChangeCard } from "@/models/profileChanges";
import type { TimeOffRequest } from "@/models/timeOff";
import { partialMock } from "@/test/types";
import { CardWindows } from "./CardWindows";
import { DecisionCard } from "./DecisionCard";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }), usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));
jest.mock("@/components/hooks/useCompanyToday", () => ({ useCompanyToday: () => "2026-12-31" }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "me" }) }));
jest.mock("@/components/ui/NamedFace", () => ({
  NamedFace: ({ name, avatarUrl }: { name: string; avatarUrl?: string | null }) => <span data-testid="face">{`${name} ${avatarUrl}`}</span>,
}));
jest.mock("@/components/modules/hints", () => ({ useHint: () => ({}) }));
jest.mock("@/components/modules/waiting/hooks/useDecisionContext", () => ({
  useDecisionContext: () => ({ data: { requesterName: "Lena Novak", requesterGivenName: "Lena", requesterAvatarUrl: "/leave.png" } }),
  usePolicyName: () => "Vacation",
}));
jest.mock("@/components/modules/waiting/hooks/useChangeLine", () => ({ useChangeLine: () => () => "Riga → Vilnius" }));
jest.mock("@/components/modules/profileChanges", () => ({
  DeclineChangeDialog: ({ firstName, value, ids }: { firstName: string; value: string; ids: string[] }) => <p>{`change: ${firstName}, ${value}, ${ids.join()}`}</p>,
  useFieldNames: () => ({ list: () => "" }),
}));
jest.mock("@/components/modules/organization/modules/profile/components/DetailsRequest", () => ({
  FinishProfileWindow: ({ userId }: { userId: string }) => <p>{`finish: ${userId}`}</p>,
}));
jest.mock("@/components/modules/timeOff/DeclineLeaveDialog", () => ({
  DeclineLeaveDialog: ({ target }: { target: DeclineTarget | null }) =>
    target && <p>{`leave: ${target.requestId} v${target.version}, ${target.firstName}, ${target.policyName}`}</p>,
}));

const leave: DeckCard = {
  key: "time-off:r1", group: "DECIDE", kind: "TIME_OFF",
  request: partialMock<TimeOffRequest>({
    id: "r1", version: 4, unit: "DAYS", requestedAmount: 5, startDate: "2027-01-11", endDate: "2027-01-15", createdAt: "2026-12-30T09:00:00Z",
    status: "PENDING" as TimeOffRequest["status"],
  }),
};
const change: DeckCard = {
  key: "change", group: "DECIDE", kind: "PROFILE_CHANGE",
  change: partialMock<ProfileChangeCard>({
    firstName: "Lena", what: "address", askedAt: "2026-12-30T09:00:00Z",
    person: partialMock<ProfileChangeCard["person"]>({ id: "u1", name: "Lena Novak", avatarUrl: "/change.png" }),
    fields: [partialMock<ProfileChangeCard["fields"][number]>({ id: "f1" }), partialMock<ProfileChangeCard["fields"][number]>({ id: "f2" })],
  }),
};
const profile: DeckCard = { key: "profile", group: "DO", kind: "PROFILE", fields: [], userId: "me" };

const windows = (card: DeckCard, open: { finishing?: boolean; declining?: boolean }) => (
  <CardWindows
    card={card} finishing={open.finishing ?? false} declining={open.declining ?? false}
    onFinishingClose={jest.fn()} onDecliningClose={jest.fn()} firstName="Lena" policyName="Vacation"
  />
);

it.each([
  ["a leave request", leave, "Lena Novak /leave.png"],
  ["a profile change", change, "Lena Novak /change.png"],
])("the card of %s shows its person's photo", (_, card, face) => {
  render(<DecisionCard card={card} leaving={null} onApprove={jest.fn()} onDone={jest.fn()} />);
  expect(screen.getByTestId("face")).toHaveTextContent(face);
});

describe("the windows a card is answered in", () => {
  it("opens the one its kind has, and none until it is asked for", () => {
    const { container, rerender } = render(<>{[leave, change, profile].map((card) => <div key={card.key}>{windows(card, {})}</div>)}</>);
    expect(container).toHaveTextContent("");
    rerender(windows(leave, { declining: true }));
    expect(screen.getByText("leave: r1 v4, Lena, Vacation")).toBeInTheDocument();
    rerender(windows(change, { declining: true }));
    expect(screen.getByText("change: Lena, Riga → Vilnius, f1,f2")).toBeInTheDocument();
    rerender(windows(profile, { finishing: true }));
    expect(screen.getByText("finish: me")).toBeInTheDocument();
  });

  it("is opened by the deck's card, with the names the card loaded", async () => {
    render(<DecisionCard card={leave} leaving={null} onApprove={jest.fn()} onDone={jest.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Decline" }));
    expect(screen.getByText("leave: r1 v4, Lena, Vacation")).toBeInTheDocument();
  });
});
