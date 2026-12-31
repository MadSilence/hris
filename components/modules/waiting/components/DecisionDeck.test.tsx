import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import type { DeckCard } from "@/components/modules/waiting/lib/deck";
import { aTask } from "@/test/fixtures/lifecycleProcess";
import { DecisionDeck } from "./DecisionDeck";

const mockApprove = jest.fn();
jest.mock("@/components/modules/waiting/hooks/useAnswers", () => ({ useAnswers: () => ({ approve: mockApprove, markDone: jest.fn() }) }));
jest.mock("./DecisionCard", () => ({
  DecisionCard: ({ card, leaving, preview, onApprove }: { card: DeckCard; leaving: string | null; preview?: boolean; onApprove: () => void }) => (
    <button type="button" data-leaving={leaving ?? "no"} data-preview={preview} onClick={() => onApprove()}>{card.key}</button>
  ),
}));

const card = (key: string): DeckCard => ({ key, group: "DECIDE", kind: "AUTOMATION", task: aTask({ id: key }) });

const Deck = () => {
  const [deck, setDeck] = React.useState([card("one"), card("two"), card("three")]);
  return <DecisionDeck deck={deck} onSkip={jest.fn()} onUndone={jest.fn()} onAnswered={(key) => setDeck((all) => all.filter((each) => each.key !== key))} />;
};

const wait = (ms: number) => act(() => jest.advanceTimersByTimeAsync(ms));
const front = () => screen.queryAllByRole("button").at(-1);

describe("the deck when a card is approved", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    Element.prototype.animate = jest.fn() as unknown as Element["animate"];
  });
  afterEach(() => {
    delete (Element.prototype as { animate?: unknown }).animate;
    jest.useRealTimers();
  });

  it("keeps the card while its ring nods, shows the next one under it as it leaves, and counts one less", async () => {
    mockApprove.mockResolvedValue(true);
    render(<Deck />);
    fireEvent.click(screen.getByText("one"));
    await wait(400);
    expect(front()).toHaveTextContent("one");
    expect(front()).toHaveAttribute("data-leaving", "nod");
    expect(screen.getByText("1 of 3")).toBeInTheDocument();
    await wait(400);
    expect(screen.getByText("one")).toHaveAttribute("data-leaving", "approve");
    expect(screen.getByText("two")).toBeInTheDocument();
    expect(screen.getByText("1 of 2")).toBeInTheDocument();
    await wait(400);
    expect(screen.queryByText("one")).not.toBeInTheDocument();
    expect(front()).toHaveTextContent("two");
  });

  it("keeps a refused card where it was", async () => {
    mockApprove.mockResolvedValue(false);
    render(<Deck />);
    fireEvent.click(screen.getByText("one"));
    await wait(1500);
    expect(front()).toHaveTextContent("one");
    expect(front()).toHaveAttribute("data-leaving", "no");
    expect(screen.getByText("1 of 3")).toBeInTheDocument();
  });
});
