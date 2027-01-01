import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { AnswerBlock } from "@/models/assistant";
import { readReportDraft } from "@/lib/reportDraftHandoff";
import { ActionCard } from "./ActionCard";

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
const apply = jest.fn();
const dismiss = jest.fn();
jest.mock("../../actions", () => ({
  applyProposalAction: (...args: unknown[]) => apply(...args),
  dismissProposalAction: (...args: unknown[]) => dismiss(...args),
}));

type ChangeBlock = Extract<AnswerBlock, { kind: "change" }>;
const definition = { dataset: "PEOPLE", measures: [{ id: "headcount" }] } as unknown as Extract<
  NonNullable<ChangeBlock["edit"]>,
  { kind: "report" }
>["definition"];
const reportCard = (patch: Partial<ChangeBlock> = {}): ChangeBlock => ({
  kind: "change",
  id: "b1",
  proposalId: "p1",
  expiresAt: new Date(Date.now() + 600_000).toISOString(),
  changes: [],
  from: "",
  state: "draft",
  verb: "save",
  edit: { kind: "report", name: "Headcount", definition, conversationId: "conv-1" },
  ...patch,
});

describe("ActionCard — a report drafted in the chat", () => {
  beforeEach(() => {
    push.mockReset();
    apply.mockReset();
    dismiss.mockReset();
    sessionStorage.clear();
  });

  it("offers its buttons until the moment the server named, and no longer", () => {
    jest.useFakeTimers();
    const block = reportCard({ expiresAt: new Date(Date.now() + 5_000).toISOString() });
    render(<ActionCard block={block} onChange={jest.fn()} onAskAgain={jest.fn()} />);
    expect(screen.getByRole("button", { name: "Open in editor" })).toBeInTheDocument();
    act(() => void jest.advanceTimersByTime(5_001));
    expect(screen.queryByRole("button", { name: "Open in editor" })).toBeNull();
    jest.useRealTimers();
  });

  it("opens the report editor unsaved instead of saving it", () => {
    const onChange = jest.fn();
    render(<ActionCard block={reportCard()} onChange={onChange} />);

    expect(screen.queryByRole("button", { name: /Save report/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Open in editor/ }));

    expect(apply).not.toHaveBeenCalled();
    expect(dismiss).toHaveBeenCalledWith("p1");
    expect(push).toHaveBeenCalledWith("/reports?draft=p1");
    expect(readReportDraft("p1")).toEqual({ name: "Headcount", definition, conversationId: "conv-1" });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ openedAt: expect.any(String) }));
  });

  it("once opened, offers only to open it again", () => {
    render(<ActionCard block={reportCard({ openedAt: "10:05" })} onChange={jest.fn()} />);

    expect(screen.getByText("Opened in the report editor")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Open again/ }));
    expect(dismiss).not.toHaveBeenCalled();
    expect(push).toHaveBeenCalledWith("/reports?draft=p1");
  });
});

describe("ActionCard — a change some people were refused", () => {
  it("names whoever was left as they were, and why, on the applied card", async () => {
    apply.mockReset();
    apply.mockResolvedValue({ status: "SUCCESS", data: { status: "APPLIED", refused: [{ code: "U00064", names: ["Ann Lee", "Bob Lee"] }] } });
    const onChange = jest.fn();
    const draft = reportCard({ verb: "apply", edit: undefined });
    const { rerender } = render(<ActionCard block={draft} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    rerender(<ActionCard block={onChange.mock.calls[0][0]} onChange={onChange} />);
    expect(screen.getByText("Applied")).toBeInTheDocument();
    expect(screen.getByText(/^Not changed: Ann Lee, Bob Lee\. You can’t log in as this person/)).toBeInTheDocument();
  });
});

describe("ActionCard — people who get another calendar", () => {
  const people = (n: number) =>
    Array.from({ length: n }, (_, i) => ({ name: `Person ${i + 1}`, from: "Lithuania", to: "Georgia", person: { avatarUrl: null }, country: "GE" }));
  const block = (patch: Partial<ChangeBlock> = {}) =>
    reportCard({ verb: "apply", edit: undefined, changes: people(7), done: { key: "done.holidayWay", values: { to: "BY_COUNTRY" } }, ...patch });

  it("shows the first five, then everybody", () => {
    render(<ActionCard block={block()} onChange={jest.fn()} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    fireEvent.click(screen.getByRole("button", { name: "Show all 7" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(7);
    expect(screen.queryByRole("button", { name: /Show all/ })).toBeNull();
  });

  it("says what was switched once applied, and has the pages beside it read again", async () => {
    apply.mockReset();
    apply.mockResolvedValue({ status: "SUCCESS", data: { status: "APPLIED" } });
    const queries = new QueryClient();
    const refetch = jest.spyOn(queries, "invalidateQueries");
    const onChange = jest.fn();
    const card = (b: ChangeBlock) => (
      <QueryClientProvider client={queries}>
        <ActionCard block={b} onChange={onChange} />
      </QueryClientProvider>
    );
    const { rerender } = render(card(block()));
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ state: "applied" })));
    expect(refetch).toHaveBeenCalled();
    rerender(card(block({ state: "applied", appliedAt: "14:32" })));
    expect(screen.getByText("Switched to By country")).toBeInTheDocument();
  });
});
